# Handoff de credencial MUTH LIVE — preparação, sem activação

A produção Fedha permanece prelaunch somente informativo: `PUBLIC_PRELAUNCH=true`, `PUBLIC_SIGNUP_ENABLED=false`, `MUTH_OIDC_ENABLED=false`, `FREE_LAUNCH=true`, pagamentos e SMS bloqueados. Não colocar o cliente LIVE no ambiente, não reiniciar a aplicação nem publicar cadastro neste passo.

## Entrega autorizada, no mesmo VPS
1. O administrador MUTH valida a decisão de produção legítima da organização/aplicação, exacto callback e scopes; não modificar a decisão por SQL nem reutilizar cliente TESTES. Confirme o pedido/cliente específico no serviço autorizado. A operação de emissão/consulta única do segredo é da MUTH, não do Fedha.
2. Copiar somente o código versionado do receptor para servidor e verificar hash; executar **root-local** `python3 import_secret.py --preflight`. O preflight verifica pasta root-only e flags não sensíveis, exige destino inexistente. Não emitir o segredo antes dessa confirmação.
3. O produtor MUTH de uso único deve retornar apenas um envelope JSON à **pipe local**, nunca a terminal, histórico, log, tool output ou Git:

```json
{"environment":"live","approved":true,"client_id":"app-<id fictício>","client_secret":"mcs_<segredo fictício>","redirect_uri":"https://app.fedha.live/v1/auth/muth/callback","scopes":["openid","muth.verified_identity"]}
```

Usar `set -o pipefail` no processo de entrega autorizado: **produtor MUTH validado → stdin de `python3 import_secret.py`**. O receptor rejeita ambiente sandbox, cliente TESTES, callback/scopes incorrectos, envelope extra ou formato inesperado. Nunca utilizar redirecção para ficheiro partilhado, variável em argv ou saída de diagnóstico. Não executar a operação se a MUTH ainda não tiver aprovado e emitido o cliente. O receptor verifica o envelope mas **não substitui a validação da decisão pela MUTH**.

4. O receptor grava atomicamente em `/srv/fedha-app-production/secrets/muth-live/`, directório 0700 e dois ficheiros 0600 root-only: `muth_oidc_client_id`, `muth_oidc_client_secret`. Só produz mensagem genérica STORED/REFUSED. Não sobrescreve segredo existente. Se falhar após uma emissão única, não tentar adivinhar/revelar o valor; coordenar rotação autorizada na MUTH. QA usa exclusivamente credenciais fictícias.

5. Confirmar presença/permissões e formato por booleanos dentro do servidor, sem mostrar conteúdo. Excluir segredos do Docker build context, repositórios, backup não protegido, logs e frontend. **Não copiar para `api.env` nem habilitar OIDC nesta etapa.** A futura activação requer revisão separada de segurança, prova real mínima, deploy MUTH calibrado e condições Fedha.

## Contrato de prova
Fedha valida JWS RS256/JWKS, issuer/audience, PKCE, state, nonce, exp, iat e binding da sessão. Para confirmação só aceita `muth_verified_identity:{verified:true,document_type:"bi",verified_at:ISO}` e referência pairwise `user_ref:mth_usr_<32hex>`. Qualquer sandbox, prova ausente, negativa, legado com atributos extras ou atributos pessoais inesperados não confere verificação. BI bruto/rosto/selfie/tokens do fornecedor não são guardados; não consultar endpoints de documentos. Uma prova de identidade não equivale a KYC financeiro.

## Teste local
`python3 -m unittest test_import_secret.py` no directório do receptor valida apenas modo/atomicidade e envelope sintético. O laboratório `apps/api/test/interop/muth-live-gate.ts` executa MUTH FastAPI ASGI real e Fedha PGlite isolado com conta/cliente/segredo/JWKS todos sintéticos, sem tráfego externo. Um cliente marcado LIVE de laboratório pode concluir o exchange real, mas, sem documento/rosto/prova de vida, o Fedha deve negar a criação de conta. Não simula nem promete aprovação biométrica real.

Não abrir cadastro, SMS, pagamentos ou acesso autenticado até MUTH LIVE emitir a prova válida de uma jornada autorizada e todos os bloqueios anteriores serem revistos.

## Ensaio do motor e consentimento (30-12-2026)

`engine_consent_lab.py` é um teste de integração descartável, executado na imagem instalada MUTH com modelos de pesquisa montados somente para leitura, SQLite em memória, ausência de rede externa e fornecedor de e-mail simulado. Cria exclusivamente um cliente e conta sintéticos dentro do processo, não utiliza a consola real nem altera aprovações. Verifica login de conta, confirmação de e-mail, MFA, autorização OIDC, consentimento de captura recusado/aceite, início de sessão de captura, rejeição de conclusão sem BI/rosto e cancelamento. O teste não envia fotos, não cria qualquer identidade, não autoriza publicação.
