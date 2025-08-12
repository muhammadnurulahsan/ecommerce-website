import { CHATS } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import { Chat, ChatMessage } from '@/types/chat';
import { PaginatedResponse } from '@/types/pagination';
import { CookieValueTypes } from 'cookies-next';
import queryString from 'query-string';

export interface GetChatMessagesResponse {
  limit: number;
  offset: number;
  total: number;
  results: {
    chatId: number;
    results: ChatMessage[];
  };
}

export interface GetChatsParams {
  filter_by?: 'all' | 'sent' | 'unread';
  q?: string;
  limit?: number;
  offset?: number;
}

export type GetChatsResponse = PaginatedResponse<{
  results: Chat[];
  unreadCount: number;
  filters: {
    sent: number;
    unread: number;
    all: number;
  };
}>;

export const getUserChats = async (
  params?: GetChatsParams,
  token?: CookieValueTypes,
) => {
  const searchParams = params ? queryString.stringify(params) : undefined;
  const res = await requestAPI
    .get(CHATS.LIST, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
      searchParams,
    })
    .json<GetChatsResponse>();
  return res;
};

/* export const getChatMessages = async (chatId: number) => { */
/*   const res = await axiosAPI.get<GetChatMessagesResponse>( */
/*     CHATS.MESSAGES(chatId) */
/*   ); */
/*   return res.data; */
/* }; */
