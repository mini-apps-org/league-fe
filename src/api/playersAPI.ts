import type { ApiEnvelope, ApiPage } from '@/types/api';
import type {
  CreatePlayerInput,
  Player,
  PlayerListItem,
  PlayerListParams,
  UpdatePlayerInput,
} from '@/types/players';

import { BaseAPI } from './baseAPI';
import { ENDPOINTS } from './endpoints';

// The proposed league-be /players routes (players-api-contract.md in the team-players plan).
class BasePlayersAPI extends BaseAPI {
  // `cursor` is the previous page's metadata.next_cursor, valid only with the same filters
  // and sort; '' asks for the first page.
  async fetchPlayers(params: PlayerListParams, cursor: string): Promise<ApiPage<PlayerListItem>> {
    return this.get<ApiPage<PlayerListItem>>(ENDPOINTS.PLAYERS, { ...params, cursor });
  }

  async fetchPlayer(playerId: string): Promise<Player> {
    const { data } = await this.get<ApiEnvelope<Player>>(`${ENDPOINTS.PLAYERS}/${playerId}`);

    return data;
  }

  // A 409 when the member ID is already taken.
  async createPlayer(input: CreatePlayerInput): Promise<Player> {
    const { data } = await this.post<ApiEnvelope<Player>>(ENDPOINTS.PLAYERS, input);

    return data;
  }

  // A skill-level change also needs player.change_skill_level (403005 without it).
  async updatePlayer(playerId: string, input: UpdatePlayerInput): Promise<Player> {
    const { data } = await this.patch<ApiEnvelope<Player>>(
      `${ENDPOINTS.PLAYERS}/${playerId}`,
      input,
    );

    return data;
  }
}

export const PlayersAPI = new BasePlayersAPI();
