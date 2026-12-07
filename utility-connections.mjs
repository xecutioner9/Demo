import { createServer } from 'node:http';

// Keep the customer account separate from the city of each service site.
const accounts = new Map([
  ['xyz', { accountName: 'XYZ Company', accountCountry: 'UK', accountCity: 'London' }],
  ['abc', { accountName: 'ABC Company', accountCountry: 'UK', accountCity: 'Manchester' }],
  ['ppp', { accountName: 'PPP Company', accountCountry: 'UK', accountCity: 'Lincoln' }],
]);

const connections = [
  { id: 'UC-001', accountId: 'xyz', siteNumber: 'SITE-001', siteCity: 'London', contactName: 'Mr Smith', serviceProvider: 'NPOWER' },
  { id: 'UC-002', accountId: 'abc', siteNumber: 'SITE-002', siteCity: 'Manchester', contactName: 'Mr Jean', serviceProvider: 'NPOWER' },
  { id: 'UC-003', accountId: 'ppp', siteNumber: 'SITE-003', siteCity: 'Lincoln', contactName: 'Mr Sean', serviceProvider: 'Octopus' },
  { id: 'UC-004', accountId: 'ppp', siteNumber: 'SITE-004', siteCity: 'Luton', contactName: 'Mr Happy Singh', serviceProvider: 'Octopus' },
  { id: 'UC-005', accountId: 'ppp', siteNumber: 'SITE-005', siteCity: 'Milton Keynes', contactName: 'Mr Naj Singh', serviceProvider: 'Octopus' },
].map(connection => ({ ...connection, ...accounts.get(connection.accountId) }));

const filterFields = ['accountId', 'accountName', 'serviceProvider', 'siteNumber', 'siteCity'];
const normalize = value => value.trim().toLowerCase();

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(body, null, 2));
}

const server = createServer((request, response) => {
  const { pathname, searchParams } = new URL(request.url, 'http://localhost');
  if (pathname !== '/api/utility-connections') {
    return sendJson(response, 404, { error: 'Use GET /api/utility-connections.' });
  }
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return sendJson(response, 405, { error: 'Only GET is supported.' });
  }

  for (const [field] of searchParams) {
    if (!filterFields.includes(field)) {
      return sendJson(response, 400, { error: `Unknown filter: ${field}`, filterFields });
    }
  }

  const matches = connections.filter(connection =>
    Array.from(searchParams).every(([field, value]) =>
      normalize(connection[field]) === normalize(value)
    )
  );
  sendJson(response, 200, { count: matches.length, connections: matches });
});

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);
server.listen(port, host, () => {
  console.log(`Listening on http://${host}:${server.address().port}/api/utility-connections`);
});
