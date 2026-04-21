import { graphqlJson, graphqlMultipart } from '@/bootcamp/lib/graphql';
import {
  GQL_CHANGE_MY_PASSWORD,
  GQL_LOGOUT_EVERYWHERE,
  GQL_MY_PROFILE,
  GQL_UPDATE_MY_PROFILE,
  GQL_UPLOAD_MY_AVATAR,
} from '@/bootcamp/lib/graphql-operations';

export type MeProfile = {
  id: string;
  email: string;
  role: 'ADMIN' | 'LEARNER';
  fullName: string | null;
  avatarUrl: string | null;
  avatarUpdatedAt: string | null;
};

export async function fetchMeProfile(signal?: AbortSignal): Promise<MeProfile> {
  const data = await graphqlJson<{ myProfile: MeProfile }>(
    GQL_MY_PROFILE,
    {},
    { signal },
  );
  return data.myProfile;
}

export async function updateMeProfile(input: { fullName: string | null }): Promise<void> {
  await graphqlJson<{ updateMyProfile: unknown }>(GQL_UPDATE_MY_PROFILE, {
    fullName: input.fullName,
  });
}

export async function uploadMyAvatar(file: File): Promise<{ avatarUrl: string }> {
  const data = await graphqlMultipart<{ uploadMyAvatar: { ok?: boolean; avatarUrl: string } }>(
    GQL_UPLOAD_MY_AVATAR,
    { file: null },
    [{ paths: ['variables.file'], file }],
  );
  return { avatarUrl: data.uploadMyAvatar.avatarUrl };
}

export async function logoutEverywhere(): Promise<void> {
  await graphqlJson<{ logoutEverywhere: { ok?: boolean } }>(GQL_LOGOUT_EVERYWHERE);
}

export async function changeAdminPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await graphqlJson<{ changeMyPassword: unknown }>(GQL_CHANGE_MY_PASSWORD, {
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
  });
}
