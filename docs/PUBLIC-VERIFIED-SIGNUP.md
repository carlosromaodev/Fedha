# Fedha Live — cadastro público gratuito com prova de identidade obrigatória

**Preparação apenas, não publicar.** Não reutilizar o staging TESTES, a base que contém a conta de teste, o cliente sandbox, seus segredos ou o relay de destinatário único.

## Fluxo
1. Iniciar cadastro no Fedha; criar transacção OIDC PKCE S256, state e nonce, cookie host-only HttpOnly Secure.
2. Redireccionar à MUTH; a MUTH deverá exigir documento, rosto, prova de vida e consentimento próprio quando não exista prova válida. Qualquer QR/continuação móvel é apresentado e gerido pela MUTH, não por uma imitação no Fedha.
3. Confirmar código/token/issuer/audience/nonce/assinatura RS256 e exigir prova assinada afirmativa, tipo BI, validade temporal e referência pseudónima. Rejeitar sandbox, ausência de prova, valor falso, callback sem sessão ou replay.
4. Só mostrar dados necessários ao cadastro quando a transacção HttpOnly válida declara verified=true. O servidor valida novamente no registo; query string ou alteração de frontend não é autoridade.
5. Criar uma única conta Fedha com vínculo pseudónimo (sem fotografia, selfie, número do BI, dados biométricos ou token MUTH armazenados). Prova de identidade não equivale a KYC financeiro.
6. Verificar telefone por SMS e disponibilizar funções gratuitas. O login de contas existentes, senha, 2FA e políticas de segurança continuam válidos.

## Preparar produção separada
- PostgreSQL novo, vazio, com serviço DNS interno `fedha-production-db`, base `fedha_production`, novo utilizador e password; armazenamento, encryption key, JWT secret, backups e rede próprios. Nunca copiar base, storage, tokens ou cookies do staging. Sem seed demo.
- Em produção manter `PUBLIC_SIGNUP_ENABLED=false` até a MUTH afirmar aprovação de cliente LIVE, as políticas e o teste integral de prova real estarem validados. O servidor rejeita o cadastro directo. Configuração futura requer `MUTH_OIDC_ENABLED=true`, `MUTH_OIDC_PRODUCTION_APPROVED=true`, cliente/segredo LIVE, callback/retorno HTTPS exactos, `FREE_LAUNCH=true`, todos gateways sandbox sem credenciais reais e `SANDBOX_AUTO_CONFIRM_MS=0`. Não configurar o cliente TESTES.
- Testar primeiro em perímetro privado independente, sem divulgar conta/BI. Verificar MUTH está em versão que emite prova mínima afirmativa e obriga enrollment antes da autorização; não considerar ACR ou sessão OIDC simples prova completa.
- SMS: credencial Ombala confinada a relay exclusivo, CODESMS, TLS/host allowlist, segredo API-relay, confirmação da autorização comercial, limites de orçamento e bloqueio de SMS fora dos fluxos transaccionais. O backend limita 3/h e 8/dia por destinatário, teto de 120 tentativas/h e cooldown; persiste tentativas falhadas para não permitir retry imediato. Antes da abertura geral, relay deve aplicar quotas persistentes, transaccionais e idempotência/limites globais para concorrência, sem log de telefone ou código. Rate limiting HTTP por IP e teste de abuso real em ambiente de validação; não transportar allowlist do staging.
- Validar termos/privacidade e AVISO de identidade; operação gratuita sem cobrança, splits, custódia, wallet ou transferências. Publicar apenas depois de decisão explícita de abertura e revisão jurídica.
- Ingresso de produção deve ser separado, com TLS público, proxy sanitizando cabeçalhos, websocket/SSE e API/DB privadas. **Não remover a regra IP allowlist do staging** nem apontar automaticamente o app de teste ao público. Quando pronto, trocar o router para novo gateway de produção por mudança controlada com rollback, mantendo apresentação no domínio raiz.
- Botão «Criar conta» da landing deve apontar apenas para o app de produção validado e disponibilizado; não publicar o CTA de cadastro enquanto só existir sandbox.
