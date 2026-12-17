export const columns = {
  backlog: "Backlog",
  todo: "Por hacer",
  doing: "En curso",
  done: "Terminadas",
};

export const priorities = ["alta", "media", "baja"];
export const pointsOf = (tasks) => tasks.reduce((sum, item) => sum + item.points, 0);

export function sprintProgress(tasks) {
  const total = pointsOf(tasks);
  const done = pointsOf(tasks.filter((task) => task.status === "done"));
  return { total, done, percentage: total ? Math.round((done * 100) / total) : 0 };
}
export const createId = () => crypto.randomUUID?.() ?? Array.from(
  crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0"),
).join("");

export function sample() {
  const sprints = [
    { id: "s1", name: "Sprint 01", goal: "Permitir que los estudiantes consulten y reserven salas de estudio." },
    { id: "s2", name: "Sprint 02", goal: "Gestionar cancelaciones y enviar recordatorios de las reservas." },
  ];
  const rows = [
    ["Filtrar las salas por capacidad", "backlog", "", 3, "media", "Luna"],
    ["Valorar el espacio después de la visita", "backlog", "", 5, "baja", "Nico"],
    ["Mostrar los horarios disponibles", "todo", "s1", 5, "alta", "Ada"],
    ["Añadir la reserva al calendario", "todo", "s1", 3, "media", "Teo"],
    ["Validar el límite de reservas por día", "doing", "s1", 3, "alta", "Luna"],
    ["Confirmar la hora y la sala elegidas", "doing", "s1", 2, "media", "Nico"],
    ["Consultar el catálogo de salas", "done", "s1", 5, "alta", "Ada"],
    ["Ver los detalles de cada espacio", "done", "s1", 3, "media", "Teo"],
    ["Distinguir las salas accesibles", "done", "s1", 2, "baja", "Luna"],
    ["Liberar el cupo al cancelar", "todo", "s2", 3, "alta", "Ada"],
    ["Programar un aviso el día anterior", "todo", "s2", 5, "media", "Teo"],
  ];
  return { sprints, tasks: rows.map(([title, status, sprintId, points, priority, owner], i) => ({
    id: "us-" + (101 + i), title, status, sprintId, points, priority, owner,
  })) };
}

export function moveTask(task, status, sprintId) {
  return { ...task, status, sprintId: status === "backlog" ? "" : sprintId };
}

export function withoutSprint(data, id) {
  return {
    sprints: data.sprints.filter((sprint) => sprint.id !== id),
    tasks: data.tasks.map((task) => task.sprintId === id ? moveTask(task, "backlog", "") : task),
  };
}

export function updateItem(items, updated) {
  return items.some((item) => item.id === updated.id)
    ? items.map((item) => item.id === updated.id ? updated : item)
    : [...items, updated];
}

export function workload(tasks) {
  const members = new Map();
  for (const task of tasks) {
    if (task.status === "backlog") continue;
    const owner = task.owner || "Sin asignar";
    const row = members.get(owner) ?? { owner, total: 0, done: 0, active: 0 };
    row.total += task.points;
    if (task.status === "done") row.done += task.points;
    if (task.status === "doing") row.active += 1;
    members.set(owner, row);
  }
  return [...members.values()].sort((a, b) => (b.total - b.done) - (a.total - a.done));
}
