import { createCrudService } from "./crudService";

const service = createCrudService("/members");

export const getMembers = service.list;
export const getMember = service.getById;
export const createMember = service.create;
export const updateMember = service.update;
export const deleteMember = service.delete;
