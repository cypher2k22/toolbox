import postgres from "postgres";
export const sql = postgres(process.env.DATABASE_URL || "postgresql://cypher@localhost:5432/toolbox_test");
export const resetUsers = () => sql`DELETE FROM "user"`;
export const usersByEmail = (email: string) => sql`SELECT * FROM "user" WHERE email = ${email}`;
