import { z } from "zod";

export const memberSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(55),
  lastName: z.string().min(1, "Last name is required").max(55),
  email: z.string().min(1, "Email is required").email("Invalid email"),
  phone: z.string().optional().or(z.literal("")),
  dateOfBirth: z.string().optional().or(z.literal("")),
  gender: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
});

export const trainerSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(55),
  lastName: z.string().min(1, "Last name is required").max(55),
  email: z.string().min(1, "Email is required").email("Invalid email"),
  phone: z.string().optional().or(z.literal("")),
  specialization: z.string().optional().or(z.literal("")),
  salary: z.string().optional().or(z.literal("")),
});

export const planSchema = z.object({
  name: z.string().min(1, "Plan name is required"),
  durationDays: z.string().min(1, "Duration is required"),
  price: z.string().min(1, "Price is required"),
  description: z.string().optional().or(z.literal("")),
});

export const classSchema = z.object({
  name: z.string().min(1, "Class name is required"),
  trainerId: z.string().min(1, "Trainer is required"),
  schedule: z.string().min(1, "Schedule is required"),
  durationMinutes: z.string().min(1, "Duration is required"),
  capacity: z.string().optional().or(z.literal("")),
});

export const checkInSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
});

export const membershipSchema = z.object({
  memberId: z.string().min(1, "Member is required"),
  planId: z.string().min(1, "Plan is required"),
  endDate: z.string().optional().or(z.literal("")),
});
