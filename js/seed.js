/* ============ Dados de demonstração (Seed) ============ */
window.buildSeed = function(){
  const T = U.todayISO();
  const d = n => U.addDays(T, n);
  const hm = (h,m) => `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;

  const tutores = [
    {id:'tut1', nome:'Mariana Costa', cpf:'034.221.875-04', telefone:'(11) 98765-4321', email:'mariana.costa@email.com', endereco:'Rua das Acácias, 245 — Vila Mariana, São Paulo/SP', contatoEmergencia:'Rafael Costa — (11) 99123-8877'},
    {id:'tut2', nome:'Ricardo Almeida', cpf:'412.908.336-19', telefone:'(11) 97654-1122', email:'ricardo.almeida@email.com', endereco:'Av. Brasil, 1890, ap. 92 — Jardins, São Paulo/SP', contatoEmergencia:'Paula Almeida — (11) 98877-2014'},
    {id:'tut3', nome:'Fernanda Nogueira', cpf:'287.554.109-72', telefone:'(11) 96543-7788', email:'fernanda.nog@email.com', endereco:'Rua Cidade de Óbidos, 78 — Brooklin, São Paulo/SP', contatoEmergencia:'João Nogueira — (11) 97001-4563'},
    {id:'tut4', nome:'Carlos Eduardo Lima', cpf:'109.776.452-30', telefone:'(11) 95432-6699', email:'cadu.lima@email.com', endereco:'Rua Verbo Divino, 1420, casa 3 — Chácara Santo Antônio, São Paulo/SP', contatoEmergencia:'Beatriz Lima — (11) 96444-9087'}
  ];

  const caes = [
    {id:'cao1', tutorId:'tut1', nome:'Thor', raca:'Labrador Retriever', nascimento:d(-540), sexo:'M', peso:31.5, porte:'Grande', castrado:true, microchip:'985141002345678', temperamento:'Sociável', restricoes:'Sem restrições', alergias:'Nenhuma conhecida', xp:340, medalhas:['Rei do Fica','Frequência Perfeita'], vacinas:[{tipo:'V8 (Polivalente)', data:d(-120), validaAte:d(245)}, {tipo:'Antirrábica', data:d(-150), validaAte:d(215)}, {tipo:'Gripe Canina', data:d(-300), validaAte:d(-10)}], vermifugo:{data:d(-85), proxima:d(10)}, obs:''},
    {id:'cao2', tutorId:'tut1', nome:'Mel', raca:'Shih Tzu', nascimento:d(-900), sexo:'F', peso:6.8, porte:'Pequeno', castrado:true, microchip:'985141009876543', temperamento:'Medroso', restricoes:'Não se alimenta de ração caseira', alergias:'Pulgas (dermatite alérgica)', xp:520, medalhas:['Passeio Zen','100% Sociável'], vacinas:[{tipo:'V10 (Polivalente)', data:d(-60), validaAte:d(305)}, {tipo:'Antirrábica', data:d(-60), validaAte:d(305)}], vermifugo:{data:d(-30), proxima:d(60)}, obs:'Sensível a tempestades; usa feromônio no berço.'},
    {id:'cao3', tutorId:'tut2', nome:'Bento', raca:'Border Collie', nascimento:d(-730), sexo:'M', peso:19.2, porte:'Médio', castrado:false, microchip:'985141004455667', temperamento:'Reativo', restricoes:'Reativo a cães em guia — manter distância no pátio', alergias:'Nenhuma', xp:710, medalhas:['Rei do Fica','Elite em Foco'], vacinas:[{tipo:'V10 (Polivalente)', data:d(-200), validaAte:d(165)}, {tipo:'Antirrábica', data:d(-200), validaAte:d(165)}], vermifugo:{data:d(-100), proxima:d(-5)}, obs:'Programa de dessensibilização em andamento.'},
    {id:'cao4', tutorId:'tut3', nome:'Luna', raca:'Golden Retriever', nascimento:d(-420), sexo:'F', peso:26.4, porte:'Grande', castrado:true, microchip:'985141001122334', temperamento:'Sociável', restricoes:'Tendência a sobrepeso — ração medida em gramas', alergias:'Intolerância a frango', xp:180, medalhas:['Frequência Perfeita'], vacinas:[{tipo:'V8 (Polivalente)', data:d(-90), validaAte:d(275)}, {tipo:'Antirrábica', data:d(-90), validaAte:d(275)}], vermifugo:{data:d(-45), proxima:d(45)}, obs:''},
    {id:'cao5', tutorId:'tut4', nome:'Pipoca', raca:'Poodle Toy', nascimento:d(-1100), sexo:'F', peso:3.9, porte:'Pequeno', castrado:true, microchip:'985141007778899', temperamento:'Dominante', restricoes:'Recebe ração da casa em croquetes separados', alergias:'Shampoo com perfume', xp:430, medalhas:['Passeio Zen'], vacinas:[{tipo:'V10 (Polivalente)', data:d(-330), validaAte:d(35)}, {tipo:'Antirrábica', data:d(-330), validaAte:d(35)}], vermifugo:{data:d(-150), proxima:d(15)}, obs:'Escolhe briga por recursos — separar petiscos individualmente.'},
    {id:'cao6', tutorId:'tut4', nome:'Zeca', raca:'Bulldog Francês', nascimento:d(-260), sexo:'M', peso:9.7, porte:'Pequeno', castrado:false, microchip:'985141005566778', temperamento:'Sociável', restricoes:'Braquicefálico — limitar exercício em calor', alergias:'Nenhuma', xp:90, medalhas:[], vacinas:[{tipo:'V8 (Polivalente)', data:d(-40), validaAte:d(325)}, {tipo:'Antirrábica', data:d(-40), validaAte:d(325)}], vermifugo:{data:d(-20), proxima:d(70)}, obs:'Filhote em fase de adaptação à creche.'}
  ];

  const profissionais = [
    {id:'pro1', nome:'Ana Beatriz Rocha', cargo:'Adestradora Sênior', telefone:'(11) 98811-2030', cor:'#0d5c63'},
    {id:'pro2', nome:'Lucas Ferreira', cargo:'Monitor de Creche', telefone:'(11) 97722-4567', cor:'#f59e0b'},
    {id:'pro3', nome:'Camila Duarte', cargo:'Tosadora & Banhista', telefone:'(11) 96633-8123', cor:'#7c3aed'}
  ];

  const planosAula = [
    {id:'pl1', titulo:'Filhote — Adaptação e Socialização', nivel:'Filhote / Adaptação', duracao:45,
      objetivo:'Construir confiança, socialização positiva e primeiros controles de casa para filhotes de 2 a 6 meses.',
      materiais:['Clicker','Petiscos de alto valor (frango desfiado)','Caixa de transporte','Tapete higiênico','Brinquedos de mordedor'],
      passos:['Aquecimento: exploração livre do ambiente com reforço de calma (2 min).','Dessensibilização: apresentar estímulos (secador em baixa, superfícies diferentes) sempre associando ao click + petisco.','Socialização controlada: encontro com 1 cão adulto vacinado e calmo, em área neutra, por 5 minutos.','Controle de mordida: interromper jogo quando a pressão da mordida aumentar — "ai" + pausa de 10s.','Higiene: levar ao tapete a cada 20 min e reforçar pesadamente o xixi no lugar certo.','Caixa de transporte: petisco lançado dentro da caixa, porta aberta, evoluindo para porta fechada por 10s.','Encerramento: busca do petisco + relaxamento no tapete.'],
      criterios:['Mordida com pressão controlada em 80% das interações','Entra na caixa de transporte voluntariamente','Ao menos 3 micções no local correto durante a aula','Contato visual com a adestradora ao ouvir o nome'],
      dicas:'Nunca puna o filhote por acidentes de xixi — apenas limpe com enzimático e reforce o lugar certo. Sessões curtas (5 min por exercício) mantêm o foco.'},
    {id:'pl2', titulo:'Obediência Básica — Comandos Fundamentais', nivel:'Obediência Básica', duracao:50,
      objetivo:'Instalar os comandos essenciais de convivência: senta, deita, fica, junto, aqui e não/deixa, com resposta consistente em ambiente controlado.',
      materiais:['Guia de 1,5 m','Clicker','Petiscos de alto valor','Guia longa de 5 m','Coleira peitoral Y'],
      passos:['Aquecimento de foco: 10 repetições de contato visual sob comando "olha".','Senta: isca lenta acima da cabeça + click no momento exato do sentar (10 reps).','Deita: isca do petisco entre as patas até o chão, click progressivo (8 reps).','Fica: 3 durações crescentes — 5s, 10s, 20s — retornando para liberar com "ok".','Junto: caminhada em linha reta com reforço a cada 5 passos na posição correta; corrigir puxão parando o avanço.','Aqui (chamada): na guia longa de 5 m, chamar com voz animada e reforçar pesadamente cada ida até o tutor.','Não/Deixa: petisco na mão fechada; liberar apenas quando o cão desistir por 3 segundos.'],
      criterios:['Senta e deita no primeiro comando em 8 de 10 tentativas','Fica por 20 segundos com o tutor a 1 metro','Caminha 20 m sem puxar a guia','Vem quando chamado na guia longa em 9 de 10 repetições'],
      dicas:'Treine sempre antes das refeições, com o cão levemente motivado. Se o cão falhar 3 vezes seguidas, reduza a dificuldade e finalize com um exercício que ele domina.'},
    {id:'pl3', titulo:'Obediência Avançada — Off-Leash e Controle de Impulsos', nivel:'Avançado & Comportamental', duracao:60,
      objetivo:'Generalizar os comandos sem guia, sob alta distração, e desenvolver autocontrole e dessensibilização para cães reativos.',
      materiais:['Guia longa de 10 m','Petiscos de alto valor e brinquedo de preferência','Coleira de identificação','Cones para circuito','Barreira visual parcial'],
      passos:['Revisão de base: senta/deita/fica com o tutor a 5 m de distância.','Controle de impulsos: "fica" com bola rolando e petisco no chão — reforçar apenas a imobilidade completa.','Off-leash progressivo: guia longa arrastando no chão → "aqui" a 10 m sob distração de brinquedo.','Dessensibilização à reatividade: outro cão apresentado a 15 m; reforço de calma, aproximando 2 m por rodada apenas se o cão mantiver descontração.','Agility recreativo: circuito de cones com túnel e salto baixo, sempre sob comando.','Caminhada off-leash simulada: 5 minutos de deslocamento com checagens aleatórias de "aqui".','Final: treino de "placeholder" (posição definida) enquanto o tutor conversa com terceiro.'],
      criterios:['Aqui imediato a 10 m sob distração de brinquedo em 8 de 10 tentativas','Fica de 1 minuto com bola rolando a 2 m','Aproximação a 5 m de cão desconhecido sem vocalizar ou avançar','Circuito de agility completo sem quebrar comando'],
      dicas:'Nunca chame o cão para algo aversivo (banho, fim do passeio) durante esta fase — "aqui" deve significar sempre algo bom. Progressão de distância só após 80% de sucesso.'}
  ];

  const aulas = [];
  const metricasSeed = {
    cao1: [[8,7,6,8,7],[8,8,7,8,8],[9,8,7,9,8]],
    cao2: [[6,5,4,7,5],[7,6,5,7,6],[7,7,6,8,7]],
    cao3: [[5,6,4,7,5],[6,6,5,7,6],[7,7,6,8,7]],
    cao4: [[9,8,8,9,8],[9,9,8,9,9],[9,9,9,9,9]],
    cao6: [[4,4,3,8,4],[5,5,4,8,5],[6,5,5,8,6]]
  };
  Object.entries(metricasSeed).forEach(([cao, semanas], si) => {
    semanas.forEach((m, ai) => {
      aulas.push({id:U.uid('aula'), caoId:cao, profId:'pro1', data:d(-(21 - si*7)), duracao:50,
        planoId: cao==='cao6' ? 'pl1' : 'pl2', notas:{foco:m[0], execucao:m[1], distracao:m[2], motivacao:m[3], autocontrole:m[4]},
        obs:'Evolução consistente nos comandos de base.', dificuldades: si===0 ? 'Falta de foco nos primeiros minutos.' : 'Pouco a corrigir nesta etapa.',
        licao:'Repetir senta e fica 10 minutos por dia em casa.', feedback:'Ótimo progresso — tutor muito parceiro nos exercícios.'});
    });
  });

  const hoje = U.todayISO();
  const crecheDia = { data: hoje, presencas: [
    {caoId:'cao1', checkin:'07:45', checkout:'', grupo:'Médio/Grande', rotina:{alimentacao:[{hora:'08:00', tipo:'Ração da escola', gramas:120, apetite:'Bom', feito:true},{hora:'17:30', tipo:'Ração da escola', gramas:120, apetite:'', feito:false}], hidratacao:false, medicacao:'Não', descanso:false, enriquecimento:false, urina:'Normal', fezes:'Normal', obs:''}},
    {caoId:'cao2', checkin:'08:10', checkout:'', grupo:'Pequeno porte', rotina:{alimentacao:[{hora:'08:00', tipo:'Ração da escola', gramas:45, apetite:'Bom', feito:true},{hora:'17:30', tipo:'Ração da escola', gramas:45, apetite:'', feito:false}], hidratacao:false, medicacao:'Não', descanso:false, enriquecimento:false, urina:'Normal', fezes:'Normal', obs:''}},
    {caoId:'cao3', checkin:'07:30', checkout:'', grupo:'Alta energia', rotina:{alimentacao:[{hora:'08:00', tipo:'Ração da casa (tutor)', gramas:90, apetite:'', feito:false},{hora:'17:30', tipo:'Ração da casa (tutor)', gramas:90, apetite:'', feito:false}], hidratacao:false, medicacao:'Não', descanso:false, enriquecimento:false, urina:'Normal', fezes:'Normal', obs:''}},
    {caoId:'cao4', checkin:'09:00', checkout:'', grupo:'Médio/Grande', rotina:{alimentacao:[{hora:'08:00', tipo:'Ração da escola', gramas:110, apetite:'Bom', feito:true},{hora:'17:30', tipo:'Ração da escola', gramas:110, apetite:'', feito:false}], hidratacao:false, medicacao:'Não', descanso:false, enriquecimento:false, urina:'Normal', fezes:'Normal', obs:''}},
    {caoId:'cao6', checkin:'08:40', checkout:'', grupo:'Pequeno porte', rotina:{alimentacao:[{hora:'08:00', tipo:'Ração da escola', gramas:55, apetite:'Bom', feito:true},{hora:'12:00', tipo:'Ração da escola', gramas:55, apetite:'', feito:false},{hora:'17:30', tipo:'Ração da escola', gramas:55, apetite:'', feito:false}], hidratacao:false, medicacao:'Não', descanso:false, enriquecimento:false, urina:'Normal', fezes:'Normal', obs:''}}
  ]};

  const limpeza = [
    {id:U.uid('lim'), setor:'Pátio A', tarefa:'Varrer e higienizar com amônia quaternária', frequencia:'Diária', responsavel:'Lucas Ferreira', horario:'07:00', produto:'Amônia quaternária 2%', status:'Concluído'},
    {id:U.uid('lim'), setor:'Pátio B', tarefa:'Varrer e higienizar + inspeção de objetos soltos', frequencia:'Diária', responsavel:'Lucas Ferreira', horario:'07:30', produto:'Amônia quaternária 2%', status:'Concluído'},
    {id:U.uid('lim'), setor:'Baias', tarefa:'Trocar camas e higienizar pisos', frequencia:'Diária', responsavel:'Lucas Ferreira', horario:'11:00', produto:'Desinfetante enzimático', status:'Pendente'},
    {id:U.uid('lim'), setor:'Sala de Aula', tarefa:'Higienizar pisos e materiais (guias, clickers)', frequencia:'Diária', responsavel:'Ana Beatriz Rocha', horario:'14:00', produto:'Álcool 70% + sabão neutro', status:'Pendente'},
    {id:U.uid('lim'), setor:'Área de Banho', tarefa:'Desinfecção de banheiras e secadores', frequencia:'Diária', responsavel:'Camila Duarte', horario:'18:00', produto:'Amônia quaternária 2%', status:'Pendente'},
    {id:U.uid('lim'), setor:'Pátio A e B', tarefa:'Lavagem pesada com jato e desinfecção total', frequencia:'Semanal', responsavel:'Equipe de manutenção', horario:'06:00', produto:'Detergente + desinfetante', status:'Programado'}
  ];

  const passeios = [
    {id:U.uid('pas'), caoId:'cao1', data:hoje, horaPrev:'16:00', duracaoPrev:30, status:'Agendado', profId:'pro2', km:0, pontos:[]},
    {id:U.uid('pas'), caoId:'cao4', data:d(-1), horaPrev:'09:00', duracaoPrev:40, status:'Concluído', profId:'pro2', km:2.4, pontos:[{tipo:'💧 Água', x:120,y:90},{tipo:'🚩 Xixi', x:200,y:140}], duracao:42, velMedia:3.4},
    {id:U.uid('pas'), caoId:'cao2', data:d(-2), horaPrev:'10:00', duracaoPrev:25, status:'Concluído', profId:'pro2', km:1.6, pontos:[{tipo:'🐾 Encontro com cão', x:150,y:110}], duracao:27, velMedia:3.6}
  ];

  const banhos = [
    {id:U.uid('ban'), caoId:'cao5', data:hoje, hora:'10:00', servicos:['Banho simples','Tosa na máquina','Corte de unhas'], status:'No Banho', checklist:{entrada:['Sem nós aparentes','Sem parasitas','Sem lesões na pele'].map((t,i)=>({t, ok:true})), saida:[]}, profId:'pro3', obs:''},
    {id:U.uid('ban'), caoId:'cao2', data:hoje, hora:'15:00', servicos:['Banho terapêutico','Hidratação'], status:'Aguardando', checklist:{entrada:[], saida:[]}, profId:'pro3', obs:'Derivado da creche — fazer antes do check-out.'},
    {id:U.uid('ban'), caoId:'cao3', data:d(-1), hora:'14:00', servicos:['Banho simples','Tosa higiênica','Limpeza de ouvidos'], status:'Pronto para Retirada', checklist:{entrada:['Sem nós aparentes','Sem parasitas','Sem lesões na pele'].map(t=>({t, ok:true})), saida:['Pelos alinhados','Unhas cortadas','Ouvidos limpos'].map(t=>({t, ok:true}))}, profId:'pro3', obs:''}
  ];

  const agenda = [
    {id:U.uid('agr'), tipo:'Aula', titulo:'Aula de Adestramento — Thor', caoId:'cao1', profId:'pro1', data:hoje, hora:'09:30', duracao:50, recorrente:true},
    {id:U.uid('agr'), tipo:'Aula', titulo:'Aula de Adestramento — Bento', caoId:'cao3', profId:'pro1', data:hoje, hora:'10:40', duracao:60, recorrente:true},
    {id:U.uid('agr'), tipo:'Banho & Tosa', titulo:'Banho e tosa — Pipoca', caoId:'cao5', profId:'pro3', data:hoje, hora:'10:00', duracao:60, recorrente:false},
    {id:U.uid('agr'), tipo:'Banho & Tosa', titulo:'Banho terapêutico — Mel', caoId:'cao2', profId:'pro3', data:hoje, hora:'15:00', duracao:75, recorrente:false},
    {id:U.uid('agr'), tipo:'Dog Walker', titulo:'Passeio — Thor', caoId:'cao1', profId:'pro2', data:hoje, hora:'16:00', duracao:30, recorrente:false},
    {id:U.uid('agr'), tipo:'Creche', titulo:'Creche — dia completo (pacote 3x/semana)', caoId:'cao1', profId:'pro2', data:hoje, hora:'07:45', duracao:600, recorrente:true},
    {id:U.uid('agr'), tipo:'Aula', titulo:'Aula de Adestramento — Luna', caoId:'cao4', profId:'pro1', data:d(1), hora:'09:30', duracao:50, recorrente:true},
    {id:U.uid('agr'), tipo:'Aula', titulo:'Aula de Adestramento — Mel', caoId:'cao2', profId:'pro1', data:d(2), hora:'14:00', duracao:50, recorrente:true},
    {id:U.uid('agr'), tipo:'Dog Walker', titulo:'Passeio em grupo — Mel e Pipoca', caoId:'cao2', profId:'pro2', data:d(1), hora:'17:00', duracao:30, recorrente:false}
  ];

  const planos = [
    {id:'pac1', nome:'Creche 1x/semana (mensal)', tipo:'Creche', preco:340, descricao:'1 dia de creche por semana, incluindo rotina completa de manejo.'},
    {id:'pac2', nome:'Creche 3x/semana (mensal)', tipo:'Creche', preco:780, descricao:'3 dias por semana com relatório diário pelo app.'},
    {id:'pac3', nome:'Creche 5x/semana (mensal)', tipo:'Creche', preco:1150, descricao:'Pacote ilimitado de dias úteis + banho mensal cortesia.'},
    {id:'pac4', nome:'Pacote 4 aulas de adestramento', tipo:'Adestramento', preco:560, descricao:'4 aulas individuais de 50 minutos na escola.'},
    {id:'pac5', nome:'Pacote 8 aulas de adestramento', tipo:'Adestramento', preco:1040, descricao:'8 aulas individuais + relatório de evolução semanal.'},
    {id:'pac6', nome:'Pacote 12 aulas de adestramento', tipo:'Adestramento', preco:1440, descricao:'12 aulas + certificado de módulo + 1 aula em domicílio.'},
    {id:'pac7', nome:'Dog Walker — assinatura 12 passeios', tipo:'Passeios', preco:900, descricao:'12 passeios de 30 minutos com relatório geolocalizado.'},
    {id:'pac8', nome:'Banho avulso (até porte médio)', tipo:'Banho/Tosa', preco:75, descricao:'Banho com shampoo hipoalergênico e secagem.'}
  ];

  const lancamentos = [
    {id:U.uid('fin'), tipo:'receita', categoria:'Creche', descricao:'Mensalidade creche 3x — Thor (Mariana Costa)', valor:780, data:d(-12), status:'Pago', tutorId:'tut1'},
    {id:U.uid('fin'), tipo:'receita', categoria:'Adestramento', descricao:'Pacote 8 aulas — Bento (Ricardo Almeida)', valor:1040, data:d(-10), status:'Pago', tutorId:'tut2'},
    {id:U.uid('fin'), tipo:'receita', categoria:'Banho/Tosa', descricao:'Banho + tosa higiênica — Zeca (Carlos Lima)', valor:130, data:d(-8), status:'Pago', tutorId:'tut4'},
    {id:U.uid('fin'), tipo:'receita', categoria:'Passeios', descricao:'Assinatura 12 passeios — Mel (Mariana Costa)', valor:900, data:d(-6), status:'Pago', tutorId:'tut1'},
    {id:U.uid('fin'), tipo:'receita', categoria:'Creche', descricao:'Mensalidade creche 5x — Luna (Fernanda Nogueira)', valor:1150, data:d(-4), status:'Pendente', tutorId:'tut3'},
    {id:U.uid('fin'), tipo:'receita', categoria:'Banho/Tosa', descricao:'Banho terapêutico + hidratação — Mel', valor:165, data:d(-2), status:'Pendente', tutorId:'tut1'},
    {id:U.uid('fin'), tipo:'receita', categoria:'Venda de Produtos', descricao:'Venda de petiscos naturais e clicker', valor:212, data:d(-1), status:'Pago'},
    {id:U.uid('fin'), tipo:'despesa', categoria:'Equipe', descricao:'Folha de pagamento — equipe operacional', valor:8600, data:d(-14), status:'Pago'},
    {id:U.uid('fin'), tipo:'despesa', categoria:'Ração/Petiscos', descricao:'Compra de ração premium e petiscos de treino', valor:1980, data:d(-9), status:'Pago'},
    {id:U.uid('fin'), tipo:'despesa', categoria:'Produtos de Limpeza', descricao:'Amônia quaternária, enzimático e materiais', valor:460, data:d(-7), status:'Pago'},
    {id:U.uid('fin'), tipo:'despesa', categoria:'Manutenção', descricao:'Manutenção de cercas e equipamentos do pátio', valor:650, data:d(-3), status:'Pendente'},
    {id:U.uid('fin'), tipo:'despesa', categoria:'Impostos', descricao:'DAS — Simples Nacional (estimado)', valor:940, data:d(-2), status:'Atrasado'}
  ];

  return {tutores, caes, profissionais, planosAula, aulas, crecheDia, limpeza, passeios, banhos, agenda, planos, lancamentos, config:{tema:'light'}};
};
