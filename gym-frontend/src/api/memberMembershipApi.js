import api from "./axios";

export const getMemberMemberships = (memberId) =>
  api.get(`/members/${memberId}/memberships`);

export const assignPlan = (memberId, data) =>
  api.post(`/members/${memberId}/memberships`, data);

export const updateMembership = (memberId, membershipId, data) =>
  api.put(`/members/${memberId}/memberships/${membershipId}`, data);
