// In-memory API of clients for the styled CRUD demo, so it works without a backend and nothing is
// saved anywhere. It is registered as window.axiosInstance, which dile-ajax uses before window.axios.

const ENDPOINT = '/api/clients';

const names = [
  'Susana', 'Petri Sanchez', 'Talleres Robledo', 'Marta Iglesias', 'Panadería La Espiga', 'Hugo Ferrer',
  'Clínica Dental Sur', 'Lucía Campos', 'Gestoría Olmedo', 'Iván Prieto', 'Librería Cervantes', 'Nuria Vidal',
  'Óptica Central', 'Pablo Reyes', 'Academia Delta', 'Rocío Navarro', 'Ferretería Molina', 'Tomás Gallego',
  'Estudio Norte', 'Elena Fuentes', 'Viveros El Pinar', 'Carla Méndez', 'Transportes Duero', 'Óscar Lozano',
  'Hotel Miramar', 'Alba Serrano', 'Imprenta Rápida', 'Diego Pastor',
];
const companies = /^(Talleres|Panadería|Clínica|Gestoría|Librería|Óptica|Academia|Ferretería|Estudio|Viveros|Transportes|Hotel|Imprenta)/;

// "YYYY-MM-DD" of some days ago, so the date filters always find clients
const daysAgo = (days) => {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(part => String(part).padStart(2, '0')).join('-');
};

let clients = names.map((name, index) => ({
  id: index + 1,
  name,
  type: companies.test(name) ? 'Empresa' : 'Particular',
  created: daysAgo(index * 13),
}));
let nextId = clients.length + 1;

const delay = (value, fail = false) => new Promise((resolve, reject) => {
  setTimeout(() => (fail ? reject(value) : resolve(value)), 250);
});
const ok = (message, data) => delay({ status: 200, data: { message, data } });
const notFound = () => delay({ response: { status: 404, data: { message: 'Cliente no encontrado' } } }, true);
const invalid = (errors) => delay({ response: { status: 422, data: { message: 'Revisa el formulario', errors } } }, true);

function search({ keyword = '', filters = [], sortField, sortDirection }) {
  const text = keyword.toLowerCase();
  const valueOf = (name) => filters.find(filter => filter.name === name && filter.active)?.value;
  const type = valueOf('type');
  const from = valueOf('created_from');
  const to = valueOf('created_to');
  const [start, end] = (valueOf('created') || '').split('/');
  const found = clients.filter(client =>
    (!text || `${client.name} ${client.type}`.toLowerCase().includes(text)) && (!type || client.type === type)
    && (!from || client.created >= from) && (!to || client.created <= to)
    && (!start || (client.created >= start && client.created <= end))
  );
  if (sortField) {
    const sign = sortDirection === 'desc' ? -1 : 1;
    found.sort((a, b) => sign * String(a[sortField]).localeCompare(String(b[sortField]), 'es', { numeric: true }));
  }
  return found;
}

function validate({ name, type }) {
  const errors = {};
  if (!name) errors.name = ['El nombre es obligatorio'];
  if (!type) errors.type = ['El tipo es obligatorio'];
  return Object.keys(errors).length ? errors : null;
}

const idOf = (url) => Number(url.split('/').pop());

window.axiosInstance = {
  get(fullUrl, { params = {} } = {}) {
    const [url, query] = fullUrl.split('?');
    if (url === `${ENDPOINT}/allids`) {
      return ok('', search(params).map(client => client.id));
    }
    if (url === ENDPOINT) {
      const found = search(params);
      const size = Number(params.per_page) || 10;
      const page = Number(new URLSearchParams(query).get('page')) || 1;
      const pageUrl = (number) => `${ENDPOINT}?page=${number}`;
      return ok('', {
        countItems: found.length,
        result: {
          data: found.slice((page - 1) * size, page * size),
          current_page: page,
          prev_page_url: page > 1 ? pageUrl(page - 1) : null,
          next_page_url: page * size < found.length ? pageUrl(page + 1) : null,
        },
      });
    }
    const client = clients.find(({ id }) => id === idOf(url));
    return client ? ok('', { ...client }) : notFound();
  },
  post(url, data) {
    if (url === `${ENDPOINT}/action`) {
      const ids = (data.relatedIds ?? []).map(Number);
      clients = clients.filter(({ id }) => !ids.includes(id));
      return ok('Clientes eliminados', { action: 'DeleteAction', data: { delete_elems: ids } });
    }
    const errors = validate(data);
    if (errors) return invalid(errors);
    const client = { id: nextId++, name: data.name, type: data.type, created: daysAgo(0) };
    clients = [client, ...clients];
    return ok('Cliente creado', { ...client });
  },
  put(url, data) {
    const client = clients.find(({ id }) => id === idOf(url));
    if (!client) return notFound();
    const errors = validate(data);
    if (errors) return invalid(errors);
    Object.assign(client, { name: data.name, type: data.type });
    return ok('Cliente guardado', { ...client });
  },
  delete(url) {
    clients = clients.filter(({ id }) => id !== idOf(url));
    return ok('Cliente eliminado', null);
  },
};
