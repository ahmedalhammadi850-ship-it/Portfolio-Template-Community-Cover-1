import { db } from "./db";
import { projects, contacts } from "@shared/schema";
import type { InsertProject, Project, InsertContact, Contact } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getProjects(): Promise<Project[]>;
  insertProject(project: InsertProject): Promise<Project>;
  deleteProject(id: number): Promise<void>;
  getContacts(): Promise<Contact[]>;
  insertContact(contact: InsertContact): Promise<Contact>;
}

class DrizzleStorage implements IStorage {
  async getProjects(): Promise<Project[]> {
    return db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async insertProject(project: InsertProject): Promise<Project> {
    const [result] = await db.insert(projects).values(project).returning();
    return result;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  async getContacts(): Promise<Contact[]> {
    return db.select().from(contacts).orderBy(desc(contacts.createdAt));
  }

  async insertContact(contact: InsertContact): Promise<Contact> {
    const [result] = await db.insert(contacts).values(contact).returning();
    return result;
  }
}

export const storage = new DrizzleStorage();
