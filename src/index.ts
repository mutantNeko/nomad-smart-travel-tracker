import { DurableObject } from "cloudflare:workers";
import { Hono } from "hono";

export class App extends DurableObject {
  private app = new Hono()
    .get("/api/trips", (c) => {
      const trips = this.ctx.storage.sql
        .exec("SELECT * FROM trips ORDER BY start_date ASC")
        .toArray();
      return c.json(trips);
    })
    .post("/api/trips", async (c) => {
      const body = await c.req.json();
      const { name, destination, start_date, end_date } = body;
      
      const res = this.ctx.storage.sql.exec(
        "INSERT INTO trips (name, destination, start_date, end_date) VALUES (?, ?, ?, ?) RETURNING id",
        name, destination, start_date, end_date
      ).one();
      
      return c.json({ id: res.id, ...body }, 201);
    })
    .delete("/api/trips/:id", (c) => {
      const id = c.req.param("id");
      this.ctx.storage.sql.exec("DELETE FROM trips WHERE id = ?", id);
      this.ctx.storage.sql.exec("DELETE FROM checklist WHERE trip_id = ?", id);
      return c.json({ ok: true });
    })
    .get("/api/trips/:id/checklist", (c) => {
      const id = c.req.param("id");
      const items = this.ctx.storage.sql
        .exec("SELECT * FROM checklist WHERE trip_id = ?", id)
        .toArray();
      return c.json(items);
    })
    .post("/api/trips/:id/checklist", async (c) => {
      const trip_id = c.req.param("id");
      const { text, category, completed } = await c.req.json();
      const res = this.ctx.storage.sql.exec(
        "INSERT INTO checklist (trip_id, text, category, completed) VALUES (?, ?, ?, ?) RETURNING id",
        trip_id, text, category, completed ? 1 : 0
      ).one();
      return c.json({ id: res.id, text, category, completed });
    })
    .patch("/api/checklist/:id", async (c) => {
      const id = c.req.param("id");
      const { completed } = await c.req.json();
      this.ctx.storage.sql.exec(
        "UPDATE checklist SET completed = ? WHERE id = ?",
        completed ? 1 : 0, id
      );
      return c.json({ ok: true });
    });

  constructor(state: DurableObjectState, env: any) {
    super(state, env);
    
    // Initialize schema
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS trips (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        destination TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS checklist (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trip_id INTEGER NOT NULL,
        text TEXT NOT NULL,
        category TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        FOREIGN KEY(trip_id) REFERENCES trips(id)
      );
    `);
  }

  async fetch(request: Request) {
    return this.app.fetch(request);
  }
}
