# Fedha — relay de e-mail privado (proposta, sem ativação)

O backend de produção está numa rede Docker interna sem acesso externo. O cadastro público gratuito exige relay HTTP com endereço interno exato e token forte; o backend não deve receber a chave Resend. A chave deverá ser restrita ao domínio auth.cavinova.tech e fornecida por operação autorizada, só ao relay, em ficheiro protegido, nunca no Git. O remetente fixo é Fedha Live <no-reply@auth.cavinova.tech>; confirmar previamente a autorização desse remetente e da conta Resend.

A implementação limita finalidade e destinatário, não aceita remetente arbitrário, nega conteúdos financeiros e URLs externas, usa quotas persistentes (50 tentativas/dia globais, 6/dia por destinatário), idempotência e não reenvia resultados incertos. Testes usam fornecedor falso, sem e-mails. Antes de ativar, confirmar o orçamento diário partilhado com MUTH, autorização do segredo, entrega ao titular de teste, alinhamento dos modelos de notificação e deploy em rede privada sem portas públicas.

A Fedha mantém PUBLIC_PRELAUNCH=true enquanto não estiver pronta a jornada real com MUTH. Configuração final: EMAIL_PROVIDER=http, EMAIL_HTTP_URL=http://fedha-production-email-relay:8080/v1/send, EMAIL_HTTP_TOKEN=token interno forte. Nunca habilitar estas variáveis na configuração prelaunch. O teste não concede aprovação biométrica.
