import api from "./apiClient";

export const getWorkspaces = () => {
  return api.get("/workspaces");
};

export const getWorkspaceInvitations = () => {
  return api.get("/workspaces/invitations");
};

export const respondToInvitation = (invitationId, accepted) => {
  return api.post(`/workspaces/invitations/${invitationId}/respond`, {
    accepted,
  });
};
