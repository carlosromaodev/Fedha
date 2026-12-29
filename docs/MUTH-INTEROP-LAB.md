# Fedha × MUTH — laboratório de interoperabilidade (TESTES)

Este teste manual não é um deploy e não substitui o aceite do titular no ambiente hospedado.

## Requisitos e execução
- Checkout **isolado** e verificado do MUTH, revisão `46ba179`, com dependências Python instaladas.
- Checkout da branch de staging Fedha, com dependências Node instaladas.
- NÃO utilizar ficheiro .env, banco, credencial, conta ou pasta de dados de produção.
- O bridge cria o servidor FastAPI pelo mecanismo oficial de testes MUTH e utiliza somente TestClient ASGI in-process, sem rede pública. O emissor HTTPS é virtual: não é feita nenhuma conexão a muth.africa ou app.fedha.live.

```sh
MUTH_LAB_ROOT=/caminho/para/checkout-muth-isolado \
MUTH_LAB_PYTHON=/caminho/para/checkout-muth-isolado/.venv/bin/python \
pnpm --filter @fedha/api exec tsx test/interop/muth-fedha-lab.ts
```

O bridge Python inicia o MUTH com base SQLite em memória, ambiente limpo, identidade de exemplo do próprio conjunto de testes e entrega de e-mail interceptada em memória. Executa a configuração de contacto e TOTP, cria aplicação sandbox sintética com segredo e chave RSA temporários, e usa os endpoints reais de autorização, consentimento, token e JWKS. O identificador público do cliente é fixado exclusivamente na base sintética de laboratório para corresponder à guarda explícita do RP TESTES; não se reutiliza o registo, chave de assinatura, segredo ou sessão da aplicação hospedada.

O Fedha executa as suas rotas, PGlite em memória, armazenamento e serviços de teste. Apenas o transporte entre os dois processos é uma ponte local stdin/stdout; os códigos, PKCE, assinatura RS256, JWKS e tokens não são fabricados pelo teste.

## Verificações
- Consentimento recusado, sem código e sem sessão.
- Consentimento aceite: código, estado, nonce, PKCE, assinatura, JWKS e callback compatíveis entre as duas implementações.
- Cookie inválido e replay não completam o callback.
- Conta sintética criada e sessão Fedha real emitida; nenhum estado de identidade verificada.
- Registo de identidade MUTH limitado ao sujeito, sem referência de prova nem timestamp. Estado KYC não iniciado.
- Login posterior regressa à mesma conta; replay de conclusão recusado.
- FREE_LAUNCH activo e todos os métodos de pagamento inactivos.

## Limites e segurança
A guarda de arranque sandbox de produção é intencionalmente mais estrita: exige NODE_ENV=production, DEPLOYMENT_ENV=staging, FREE_LAUNCH=true, client ID TESTES fixo, HTTPS/origem callback exactos, DB PostgreSQL exclusiva e comunicações externas desactivadas. O teste manual usa PGlite/Node test em memória; por isso, activa a flag **só no objecto de contexto do laboratório após a criação da aplicação**, sem alterar a guarda de configuração. Os casos negativos dessa guarda são testados separadamente na bateria automatizada `test/e2e/muth-oidc.test.ts`. Não copiar a mutação de contexto para o servidor ou a configuração de produção.

Os testes não provam login de uma pessoa real, consentimento real, serviços financeiros, acesso a documentos, biometria, SMS ou aprovação de produção pela MUTH. Não há pedido de prova real, consulta BI, upload ou tráfego externo. Não guardar artefactos do bridge, tokens, chaves ou contas de teste.
