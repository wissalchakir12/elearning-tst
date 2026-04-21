import { graphqlJson } from '@/bootcamp/lib/graphql';
import { GQL_LOGOUT, GQL_ME } from '@/bootcamp/lib/graphql-operations';

export type MeUser = {
  id: string;
  email: string;
  role: 'ADMIN' | 'LEARNER';
};

export type MeResponse = { user: MeUser | null };

export async function fetchMe(signal?: AbortSignal): Promise<MeResponse> {
  const data = await graphqlJson<{ me: MeResponse }>(GQL_ME, {}, { signal });
  return data.me;
}

export async function logout(): Promise<void> {
  await graphqlJson<{ logout: { ok?: boolean } }>(GQL_LOGOUT);
}
