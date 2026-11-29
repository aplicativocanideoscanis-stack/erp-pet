# 🐾 PatAmiga ERP — Escola Canina & Centro de Bem-Estar Animal

Sistema web completo (SaaS B2B/B2C) para gestão integrada de escolas caninas, adestramento, creche (daycare), dog walker, banho e tosa e financeiro. 100% em **Português do Brasil**, com interface responsiva (desktop + mobile/tablet), modo escuro e **persistência em LocalStorage** — sem necessidade de servidor, banco de dados ou instalação.

## 🚀 Como executar

Basta abrir o arquivo `index.html` em qualquer navegador moderno (Chrome, Edge, Firefox ou Safari). Não há build nem dependências externas.

```
erp-pet/
├── index.html          → aplicação (abra este arquivo)
├── css/styles.css      → design system (tema claro/escuro, responsivo)
└── js/
    ├── util.js         → utilitários, modais, toasts
    ├── seed.js         → dados de demonstração realistas
    ├── store.js        → estado global + persistência (LocalStorage)
    ├── charts.js       → gráficos SVG (linha, barras, radar, rosca)
    ├── app.js          → roteador, sidebar, topbar, busca global, ações
    └── pages/          → 1 arquivo por módulo
```

## 📦 Módulos

1. **Dashboard Executivo** — KPIs em tempo real, receitas × despesas, evolução das turmas, tarefas urgentes do dia.
2. **Alunos (Cães) & Tutores** — prontuário completo, vacinas/vermífugos com alertas de vencimento, WhatsApp do tutor, histórico financeiro.
3. **Adestramento** — biblioteca de planos de aula (filhote → avançado) e registro de aula com sliders técnicos (0–10) e relatório pronto para o tutor.
4. **Evolução & Gamificação** — gráficos de evolução, radar técnico, patentes caninas, barra de XP, medalhas e certificado imprimível.
5. **Creche (Daycare)** — check-in/check-out por matilhas, checklist de rotina (alimentação em gramas, hidratação, medicação, descanso, registro fisiológico) e cronograma de higienização/biossegurança.
6. **Dog Walker** — agendamento e simulador de passeio com mapa, cronômetro, distância, velocidade média e pontos de interesse (xixi, cocô, água, encontros).
7. **Banho & Tosa** — kanban de status em tempo real, checklists de entrada/saída e serviços configuráveis.
8. **Agenda Unificada** — visões diária/semanal/mensal, filtros por categoria e profissional, prevenção de conflitos e recorrências.
9. **Financeiro** — planos e pacotes, contas a receber/pagar, recibos imprimíveis, DRE simplificado e fluxo de caixa.

## ✨ Recursos adicionais (v2.0)

- **GPS real** no Dog Walker (Geolocation API) com mapa interativo Leaflet/OpenStreetMap, rota gravada em coordenadas, precisão do sinal e fallback automático para modo simulado.
- **Fotos dos cães** no prontuário (upload redimensionado automaticamente para o LocalStorage).
- **Gestão de Equipe** — CRUD de profissionais com cargas de trabalho (aulas, passeios, atendimentos) e cor no calendário.
- **Cobranças integradas** — banho/tosa (por tabela de preços de serviços) e passeios geram lançamentos automaticamente no financeiro.
- **Exportações** — relatório financeiro em CSV (Excel) e PDF via impressão; recibos, relatórios de aula, relatórios de passeio e certificados imprimíveis.
- **Backup e restauração** — cópia de segurança completa em JSON com um clique (rodapé da barra lateral).
- Favicon, meta theme-color e deploy contínuo via GitHub Actions.

## 🧪 Dados de demonstração

O sistema já vem pré-populado com 6 cães, 4 tutores, 3 profissionais, planos de aula completos, check-ins do dia, agendamentos de hoje e histórico financeiro do mês. Para recomeçar do zero, use o botão **“Restaurar demonstração”** no rodapé da barra lateral.
