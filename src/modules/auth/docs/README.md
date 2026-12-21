# Auth model

How league-fe knows who is signed in, protects mutating requests, handles a lost session and
gates screens. The backend (league-be) owns the session; this app only asks about it.

## Contents

1. [The session](#1-the-session)
2. [Signing in](#2-signing-in)
3. [CSRF](#3-csrf)
4. [A 401 is terminal](#4-a-401-is-terminal)
5. [Signing out](#5-signing-out)
6. [Roles and permissions](#6-roles-and-permissions)
7. [Rules](#7-rules)

## 1. The session

The session is the `sid` cookie. league-be sets it HttpOnly, so JavaScript cannot read it, and
axios sends it on every request (`withCredentials: true` in `src/shared/configs/axios.ts`).

To find out whether someone is signed in, the app asks `GET /api/v1/me`:

| Piece               | Where                                 | Notes                                                    |
| ------------------- | ------------------------------------- | -------------------------------------------------------- |
| `AuthAPI.fetchMe()` | `modules/auth/services/auth.api.ts`   | Unwraps the `ApiEnvelope<MeResponse>`                    |
| `authQueries.me()`  | `modules/auth/services/auth.hook.ts`  | Key `['auth', 'me']`, `retry: false`: a 401 is an answer |
| `useMe()`           | `modules/auth/services/auth.hook.ts`  | The one way to read the signed-in user                   |
| `MeResponse`        | `modules/auth/services/auth.type.ts`  | `{ user, roles, permissions }`                           |
| `RequireAuth`       | `modules/auth/guards/RequireAuth.tsx` | Route guard around every signed-in screen                |

`RequireAuth` renders `AppSkeleton` while `/me` is pending, `<Navigate to="/login" replace>` when
it fails, and the child routes when it succeeds. `LoginPage` runs the same query and sends a
signed-in user to `/`.

## 2. Signing in

Sign-in is Google OAuth run by league-be. `GoogleSignInButton` is an `<a href>` to
`AuthAPI.getGoogleSignInURL()` (`{API_BASE}/api/v1/auth/google/login`), never a `<button>` with
an XHR: axios cannot follow league-be's cross-origin 302 to Google, and the user must see
Google's origin in the address bar.

When sign-in fails, league-be sends the user back to `/login?error=<reason>`. `useLoginError()`
parses the reason and the login page shows its translated message:

| `?error=`      | Meaning                                        |
| -------------- | ---------------------------------------------- |
| `cancelled`    | The user pressed Cancel at Google              |
| `login_failed` | Bad state, bad id_token or expired transaction |
| `server_error` | A league-be failure                            |

The reasons live in `LOGIN_ERROR` (`src/shared/types/errors.ts`), with copy under the
`loginError` i18n keys. A new reason needs both, in en and vi.

## 3. CSRF

Cookies ride along on cross-site requests, so league-be also requires a token it can check on
every mutating request (anything but `GET`, `HEAD`, `OPTIONS`, `TRACE`).

- league-be sets a readable `csrf` cookie. In production it is `__Secure-csrf`: the cookie carries
  a Domain, which rules out the `__Host-` prefix.
- The axios request interceptor reads it with `readCSRFToken()` and copies it into the
  `X-CSRF-Token` header (`src/shared/utils/csrf.ts`). The prefixed name is checked first, so a
  plain `csrf` cookie cannot shadow it.
- Only another page on an allowed origin can read the cookie, so a matching header proves the
  request came from this app. `sid` stays the credential; `csrf` is not one.

## 4. A 401 is terminal

There is no refresh token. A 401 means the session is gone, and the only way back is a fresh
Google sign-in. The axios response interceptor handles it:

```text
response 401 ─┬─ URL is /api/v1/me ─▶ reject; RequireAuth renders <Navigate to="/login">
              └─ any other URL      ─▶ redirectToLogin(): window.location.assign('/login')
```

`/me` is exempt from the hard redirect because a 401 there means "not signed in", which the
guard handles with `<Navigate>`. `redirectToLogin()` does nothing when the page is already
`/login`, so it cannot loop.

Every failure, 401 included, still reaches the caller as an `ApiRequestError`.

## 5. Signing out

`useLogout()` posts to `/api/v1/auth/logout` (204, no body). It clears the whole query cache and
navigates to `/login` in `onSettled`, not `onSuccess`: the cookies are gone either way, and a
cached `me` would show a signed-in header to a signed-out user.

## 6. Roles and permissions

`/me` returns both. Prefer permissions: they follow the role grants in league-be's database, so
changing who may do something needs no frontend release.

| Roles        | `SUPER_ADMIN`, `CAPTAIN`, `PLAYER` (`ROLE` in `modules/auth/constants/role.constant.ts`) |
| ------------ | ---------------------------------------------------------------------------------------- |
| Permissions  | league-be permission codes such as `match.read`; typed as `string` for now               |
| Highest role | `getHighestRole(roles)`, ranked `SUPER_ADMIN` > `CAPTAIN` > `PLAYER` as league-be ranks  |

Hooks: `useRoles()`, `useIsSuperAdmin()`, `useHasRole(allowed)`, `useHasPermission(required)`.

Guards, all exported from `@/modules/auth`:

| Guard                           | Use for          | When the check fails                                |
| ------------------------------- | ---------------- | --------------------------------------------------- |
| `RequireAuth`                   | A route subtree  | `<Navigate to="/login">`                            |
| `RequireRole allowed={[…]}`     | A route subtree  | Locked `StateCard` with a link back to the schedule |
| `RequirePermission required=""` | A route subtree  | Same locked `StateCard`                             |
| `RoleGate allowed={[…]}`        | Part of a screen | Renders `fallback` (default `null`)                 |
| `PermissionGate required=""`    | Part of a screen | Renders `fallback` (default `null`)                 |

Route guards nest in `src/pages/router.tsx`: `RequireAuth` wraps the app layout, and the role or
permission guards wrap groups of routes inside it.

These checks only decide what to show. league-be enforces every rule again on each request, so a
hidden button is a convenience, not protection.

## 7. Rules

- Never infer auth from `document.cookie`. Ask `/me` through `useMe()`.
- Never call `/me` or the auth endpoints outside `modules/auth/services/`.
- Never start Google sign-in with XHR or `fetch`. It is a full-page navigation.
- Never add a refresh or retry around a 401.
- Gate new routes with `RequirePermission` where league-be has a permission code, and with
  `RequireRole` only where it does not.
- A new login error reason or error code needs `LOGIN_ERROR` / `ERROR_CODE` plus en and vi copy
  in the same change.
