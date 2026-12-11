import { BaseAPI } from '@/shared/services/api.base';
import type { ApiEnvelope, ApiPage } from '@/shared/types/api';

import { PLAYER_ENDPOINTS } from './player.endpoint';
import type {
  CreatePlayerInput,
  Player,
  PlayerListItem,
  PlayerListParams,
  UpdatePlayerInput,
} from './player.type';

// The proposed league-be /players routes (players-api-contract.md in the team-players plan).
class BasePlayersAPI extends BaseAPI {
  // `cursor` is the previous page's metadata.next_cursor, valid only with the same filters
  // and sort; '' asks for the first page.
  async fetchPlayers(params: PlayerListParams, cursor: string): Promise<ApiPage<PlayerListItem>> {
    return this.get<ApiPage<PlayerListItem>>(PLAYER_ENDPOINTS.PLAYERS, { ...params, cursor });
  }

  async fetchPlayer(playerId: string): Promise<Player> {
    const { data } = await this.get<ApiEnvelope<Player>>(`${PLAYER_ENDPOINTS.PLAYERS}/${playerId}`);

    return data;
  }

  // A 409 when the member ID is already taken.
  async createPlayer(input: CreatePlayerInput): Promise<Player> {
    const { data } = await this.post<ApiEnvelope<Player>>(PLAYER_ENDPOINTS.PLAYERS, input);

    return data;
  }

  // A skill-level change also needs player.change_skill_level (403005 without it).
  async updatePlayer(playerId: string, input: UpdatePlayerInput): Promise<Player> {
    const { data } = await this.patch<ApiEnvelope<Player>>(
      `${PLAYER_ENDPOINTS.PLAYERS}/${playerId}`,
      input,
    );

    return data;
  }
}

export const PlayersAPI = new BasePlayersAPI();
