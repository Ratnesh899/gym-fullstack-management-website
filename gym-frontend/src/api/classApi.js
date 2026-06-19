import { createCrudService } from "./crudService";

const service = createCrudService("/classes");

export const getClasses = service.list;
export const getClass = service.getById;
export const createClass = service.create;
export const updateClass = service.update;
export const deleteClass = service.delete;
