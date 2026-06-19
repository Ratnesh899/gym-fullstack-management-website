import { createCrudService } from "./crudService";

const service = createCrudService("/membership-plans");

export const getAllMembershipPlans = service.list;
export const getMembershipPlanById = service.getById;
export const createMembershipPlan = service.create;
export const updateMembershipPlan = service.update;
export const deleteMembershipPlan = service.delete;
