import { Link } from '@tanstack/react-router'

const demoCustomers = [
  'ana@exemplo.com',
  'bruno@exemplo.com',
  'carla@exemplo.com',
  'clayton@exemplo.com',
  'jorge@exemplo.com',
]

export function AboutAdmin() {
  return (
    <section aria-labelledby="admin-sobre" className="about-admin">
      <div className="admin-toolbar">
        <h2 id="admin-sobre">Sobre</h2>
      </div>

      <p className="about-lede">
        Arché é uma loja fictícia de eletrônicos feita para testar a instrumentação do RudderStack em
        um fluxo de e-commerce completo: catálogo, produto, sacola, login, checkout e pedidos. Nenhum
        pagamento é processado e nenhum dado sai do seu navegador, a não ser os eventos enviados ao
        RudderStack.
      </p>

      <h3 className="events-subtitle">Como testar sua solução</h3>
      <ol className="about-steps">
        <li>
          <strong>Configure a fonte.</strong> Na aba{' '}
          <Link to="/admin" search={{ tab: 'rudderstack' }} className="text-link">
            RudderStack
          </Link>
          , informe a write key e a data plane URL de uma fonte JavaScript e salve. Use “Testar
          conexão” para confirmar.
        </li>
        <li>
          <strong>Use a loja.</strong> Busque, filtre, abra produtos, adicione à sacola, faça login e
          conclua um pedido. Cada ação envia seus eventos.
        </li>
        <li>
          <strong>Compare.</strong> A aba{' '}
          <Link to="/admin" search={{ tab: 'events' }} className="text-link">
            Eventos
          </Link>{' '}
          lista o que deve chegar, em que momento e com quais propriedades. Confira no painel do seu
          RudderStack.
        </li>
      </ol>

      <h3 className="events-subtitle">Contas de demonstração</h3>
      <dl className="about-list">
        <div>
          <dt>Administrador</dt>
          <dd>
            <span>
              <code>admin@arche.com</code> · senha <code>admin123</code>
            </span>
          </dd>
        </div>
        <div>
          <dt>Clientes</dt>
          <dd>
            {demoCustomers.map((email) => (
              <code key={email} className="about-email">
                {email}
              </code>
            ))}
            <span className="about-note">
              senha <code>123456</code> para todos
            </span>
          </dd>
        </div>
      </dl>

      <h3 className="events-subtitle">Onde ficam os dados</h3>
      <p className="about-text">
        Credenciais do RudderStack, catálogo, usuários, pedidos e sacola ficam no{' '}
        <code>localStorage</code> deste navegador. Outro navegador ou perfil começa do zero. Para
        voltar ao estado original, use “Restaurar dados de demonstração” no fim das abas de
        administração.
      </p>

      <h3 className="events-subtitle">Limites a conhecer</h3>
      <ul className="about-bullets">
        <li>
          A proteção da área de administração existe só na interface. Sem servidor, quem editar o{' '}
          <code>localStorage</code> consegue acesso. Não use para nada além de demonstração.
        </li>
        <li>As senhas de demonstração ficam em texto puro.</li>
        <li>
          As fotos dos produtos vêm do Unsplash e do Pexels e são carregadas diretamente dos servidores
          deles.
        </li>
      </ul>

      <h3 className="events-subtitle">Tecnologia</h3>
      <p className="about-text">React, TanStack Router e Query, Vite e TypeScript. Sem backend.</p>

      <p className="about-credit">
        Desenvolvido por{' '}
        <a
          href="https://github.com/vinirz/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link"
        >
          Vinicius Reis
        </a>
      </p>
    </section>
  )
}
