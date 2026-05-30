import client from './client';

export const collaboratorsApi = {
  inviteCollaborator: (projectId: string, data: { email: string; role: string }) =>
    client.post(`/projects/${projectId}/collaborators/invite`, data),

  getCollaborators: (projectId: string) =>
    client.get(`/projects/${projectId}/collaborators`),

  updateCollaboratorRole: (projectId: string, userId: string, role: string) =>
    client.patch(`/projects/${projectId}/collaborators/${userId}`, { role }),

  removeCollaborator: (projectId: string, userId: string) =>
    client.delete(`/projects/${projectId}/collaborators/${userId}`),

  getInvite: (token: string) =>
    client.get(`/invites/${token}`),

  acceptInvite: (token: string) =>
    client.post(`/invites/${token}/accept`),

  rejectInvite: (token: string) =>
    client.post(`/invites/${token}/reject`),
};
