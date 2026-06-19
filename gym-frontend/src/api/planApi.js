import { createCrudService } from "./crudService";

const service = createCrudService("/membership-plans");

export const getPlans = service.list;
export const getPlan = service.getById;
export const createPlan = service.create;
export const updatePlan = service.update;
export const deletePlan = service.delete;
