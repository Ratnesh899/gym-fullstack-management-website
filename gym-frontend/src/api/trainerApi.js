import { createCrudService } from "./crudService";

const service = createCrudService("/trainers");

export const getTrainers = service.list;
export const getTrainer = service.getById;
export const createTrainer = service.create;
export const updateTrainer = service.update;
export const deleteTrainer = service.delete;
