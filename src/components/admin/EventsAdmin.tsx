import {
  connectionTestDoc,
  eventCatalog,
  pageNameDocs,
  type EventDoc,
} from '../../lib/tracking/catalog'

function EventRow({ doc }: { doc: EventDoc }) {
  return (
    <tr>
      <td>
        <span className="mark event-name">{doc.name}</span>
      </td>
      <td>{doc.trigger}</td>
      <td className="event-where">{doc.where}</td>
      <td>
        {doc.properties.length === 0 ? (
          <span className="event-none">Sem propriedades</span>
        ) : (
          <ul className="prop-list">
            {doc.properties.map((p) => (
              <li key={p.name}>
                <code>{p.name}</code>
                <span>{p.description}</span>
              </li>
            ))}
          </ul>
        )}
      </td>
    </tr>
  )
}

export function EventsAdmin() {
  return (
    <section aria-labelledby="admin-eventos" className="events-admin">
      <div className="admin-toolbar">
        <h2 id="admin-eventos">Eventos</h2>
        <span className="results-count">{eventCatalog.length} chamadas</span>
      </div>

      <p className="rudder-help events-intro">
        Tudo o que a aplicação envia ao RudderStack, na ordem em que aparece no uso. Os eventos só
        são enviados quando há credenciais configuradas. Administradores também enviam, e o{' '}
        <code>role</code> do <code>identify</code> permite filtrá-los.
      </p>

      <div className="admin-table-wrap">
        <table className="admin-table events-table">
          <thead>
            <tr>
              <th scope="col">Evento</th>
              <th scope="col">Quando é enviado</th>
              <th scope="col">Onde</th>
              <th scope="col">Propriedades</th>
            </tr>
          </thead>
          <tbody>
            {eventCatalog.map((doc) => (
              <EventRow key={`${doc.call}-${doc.name}`} doc={doc} />
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="events-subtitle">Nomes das telas no page</h3>
      <p className="rudder-help events-intro">
        O <code>name</code> do <code>page</code> é fixo por tela. O caminho real vai em{' '}
        <code>path</code>.
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">name</th>
              <th scope="col">Tela</th>
              <th scope="col">Caminho</th>
            </tr>
          </thead>
          <tbody>
            {pageNameDocs.map((p) => (
              <tr key={p.name}>
                <td>
                  <span className="mark event-name">{p.name}</span>
                </td>
                <td>{p.screen}</td>
                <td>
                  <code className="event-path">{p.path}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="events-subtitle">Evento de teste</h3>
      <p className="rudder-help events-intro">
        Enviado só quando você pede, direto ao data plane (sem o SDK). Não faz parte do uso normal
        da loja.
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table events-table">
          <tbody>
            <EventRow doc={connectionTestDoc} />
          </tbody>
        </table>
      </div>
    </section>
  )
}
