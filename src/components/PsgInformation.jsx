import React, { useState } from 'react';
import { Calculator, DocumentText } from 'iconsax-react';
import { Icon } from './Ui';
import { links } from '../data/content';
import { publicUrl, routeHref } from '../data/basePath';

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function PsgEligibility() {
  const [income, setIncome] = useState('');
  const [members, setMembers] = useState('');
  const invalidIncome = income !== '' && Number(income) < 0;
  const invalidMembers = members !== '' && (!Number.isInteger(Number(members)) || Number(members) < 1);
  const average = income !== '' && members !== '' && !invalidIncome && !invalidMembers
    ? Number(income) / Number(members)
    : null;
  const is2026 = new Date().getFullYear() === 2026;
  const withinLimit = average !== null && Number(income) <= Number(members) * 3242;
  let prompt = 'Preencha os dois campos para calcular a renda por pessoa.';
  if (invalidIncome) prompt = 'Informe uma renda igual ou maior que zero.';
  else if (invalidMembers) prompt = 'Informe a quantidade de pessoas em números inteiros, incluindo você.';

  return <section aria-labelledby="psg-income">
    <h2 id="psg-income" tabIndex={-1}>Quem pode se inscrever</h2>
    <div className="psg-prose">
      <p>O limite de renda familiar bruta mensal é de dois salários mínimos federais por pessoa. Nos cursos de formação inicial e continuada e nos cursos técnicos, o programa atende estudantes que cursam ou já concluíram a educação básica e trabalhadores empregados ou desempregados.</p>
      <p>Quem se enquadra nos dois perfis tem prioridade. A <a href="#psg-learning">Aprendizagem Profissional Comercial</a> segue regras próprias.</p>
    </div>
    <div className="psg-calculator" role="group" aria-labelledby="psg-calculator">
      <h3 id="psg-calculator" tabIndex={-1}><Calculator className="psg-duotone" variant="Bulk" color="currentColor" aria-hidden="true" />Calculadora de renda familiar</h3>
      <p>Some a renda bruta dos familiares que moram com você e compartilham a renda da casa. Inclua você e conte também quem não tem renda. O grupo pode incluir pais, padrastos, cônjuge ou companheiro, filhos, enteados, irmãos e avós.</p>
      <div className="psg-fields">
        <label>Renda familiar bruta&nbsp;(R$)
          <input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0,00" value={income} onChange={event => setIncome(event.target.value)} aria-invalid={invalidIncome || undefined} aria-describedby={invalidIncome ? 'psg-average' : undefined} />
        </label>
        <label>Pessoas do grupo familiar
          <input type="number" min="1" step="1" inputMode="numeric" placeholder="Ex. 4" value={members} onChange={event => setMembers(event.target.value)} aria-invalid={invalidMembers || undefined} aria-describedby={invalidMembers ? 'psg-average' : undefined} />
        </label>
      </div>
      <output id="psg-average" aria-live="polite" aria-atomic="true">{average === null ? prompt : <>
        Renda mensal por pessoa: <strong>{currency.format(average)}</strong>.
        {is2026 && (withinLimit ? ' Dentro do limite de renda do PSG em 2026.' : ' Acima do limite de renda do PSG em 2026.')}
        {is2026 && withinLimit && <> Veja <a href="#psg-enrollment">como se inscrever</a>.</>}
        {is2026 && !withinLimit && <> Consulte os <a href={routeHref(links.courses)}>cursos pagos do Senac</a>.</>}
      </>}</output>
      {is2026 && <p className="psg-income-note">Em 2026, dois salários mínimos correspondem a R$ 3.242,00. O cálculo é orientativo. Confira os demais requisitos no edital. <a href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/decreto/d12797.htm">Valor oficial do salário mínimo</a>.</p>}
      <details><summary>Ver um exemplo de cálculo</summary><p>Imagine cinco pessoas no mesmo endereço, incluindo o candidato. Três têm renda bruta de R$ 1.000, R$ 1.000 e R$ 1.500. As outras duas entram na conta com renda zero. Na calculadora, informe R$ 3.500 como renda familiar bruta e cinco como número de integrantes. O resultado é R$ 700 por pessoa ao mês.</p></details>
    </div>
  </section>;
}

export function PsgRegulation() {
  const infographic = publicUrl('/assets/psg/metodologia-psg.jpg');
  return <section aria-labelledby="psg-rules">
    <h2 id="psg-rules" tabIndex={-1}>Regulamento e metodologia</h2>
    <div className="psg-prose">
      <p>As diretrizes explicam como o Senac divulga as vagas, realiza inscrições e matrículas e define os tipos de oferta de educação profissional. Também estabelecem como calcular o gasto médio por aluno e por hora-aula, contabilizar a gratuidade, elaborar o Plano de Aplicação e seu retificativo, registrar os dados da produção e usar indicadores na avaliação das pesquisas.</p>
      <a className="psg-document" href={publicUrl('/assets/psg/diretrizes-psg.pdf')}><DocumentText className="psg-duotone" size={26} variant="Bulk" color="currentColor" aria-hidden="true" /><span>Diretrizes do PSG <small>Versão 10 · PDF</small></span><Icon name="arrow" /></a>
      <h3>Gasto médio por aluno e por hora-aula</h3>
      <p>O Senac usa o GMAHA para medir a eficiência com que aplica seus recursos na formação para o trabalho no comércio de bens, serviços e turismo.</p>
      <p>O indicador é calculado separadamente para o ensino presencial e a distância. Em cada modalidade, o cálculo considera sete categorias de curso:</p>
      <ul className="psg-course-types">
        <li>Aprendizagem profissional</li>
        <li>Habilitação profissional técnica</li>
        <li>Qualificação técnica</li>
        <li>Especialização técnica</li>
        <li>Aperfeiçoamento</li>
        <li>Qualificação profissional técnica</li>
        <li>Programa instrumental</li>
      </ul>
      <p>Para cada combinação de modalidade e categoria, o Senac divide o gasto total líquido pela carga horária efetiva (CHE) das atividades realizadas.</p>
      <p>O gasto total inclui investimentos e despesas de custeio direto, indireto e de gestão. Na apuração dos recursos do PSG, o Senac exclui o gasto realizado e a CHE ofertada em cursos de educação superior, presenciais ou a distância, pois esses cursos não fazem parte da oferta do programa.</p>
      <div className="psg-disclosures">
        <details><summary>Gasto total líquido</summary><p>Para cada tipo de ensino e de curso, o Senac soma as despesas correntes executadas e os investimentos realizados no período. Das despesas correntes, desconta encargos regulamentares como a retenção da Receita Federal e a contribuição ao sistema confederativo do comércio, responsável pela administração superior do Senac.</p></details>
        <details><summary>Carga horária efetiva</summary><p>A carga horária efetiva (CHE) corresponde às horas-aula ministradas por aluno em cada tipo de ensino e curso. Na Aprendizagem Profissional, tanto na qualificação quanto na habilitação técnica, considera a formação educacional mais 100 horas de prática na empresa. Quando a prática ocorre em laboratórios sob responsabilidade do Senac, considera a carga horária total, incluindo as horas no Senac e na empresa.</p></details>
        <details><summary>Planejamento e acompanhamento da oferta</summary><p>O compromisso financeiro é convertido em horas com base no gasto médio por aluno e por hora-aula de cada tipo de ensino e curso. A oferta é prevista no Plano de Aplicação e em seu retificativo. Os Departamentos Regionais acompanham mensalmente as horas ofertadas e executadas para acompanhar a oferta e o cumprimento do compromisso de aplicar 66,67% da Receita Líquida de Contribuição, além de 100% das subvenções aplicadas pelos regionais.</p></details>
      </div>
      <details className="psg-infographic">
        <summary><img src={infographic} alt="" width="56" height="80" loading="lazy" /><span>Ver infográfico da metodologia de cálculo</span></summary>
        <figure>
          <img src={infographic} width="780" height="1117" loading="lazy" decoding="async" alt="Infográfico do Senac com a composição do gasto total líquido, a carga horária efetiva e o cálculo do GMAHA descritos nesta seção." />
          <figcaption><a href={infographic}>Abrir imagem em tamanho original <Icon name="arrow" /></a></figcaption>
        </figure>
      </details>
    </div>
  </section>;
}

const questions = [
  ['O que é o PSG?', 'É o Programa Senac de Gratuidade, que oferece formação profissional gratuita, da formação inicial ao nível técnico. O programa entrou em operação em 2009, a partir de um acordo com o Governo Federal, para promover a inclusão social e garantir vagas sem custo para a população brasileira de baixa renda.'],
  ['Como funciona o programa?', 'O PSG atua em todo o Brasil. O Senac de cada estado divulga vagas gratuitas em cursos presenciais e a distância. A seleção segue a ordem de inscrição e as regras do edital. Na matrícula, os selecionados entregam os documentos e recebem a previsão de início das aulas.'],
  ['Quem pode participar?', 'Nos cursos de formação inicial e continuada e nos técnicos, podem concorrer pessoas com renda de até dois salários mínimos federais por integrante da família. O programa atende quem cursa ou concluiu a educação básica e trabalhadores empregados ou desempregados. Quem reúne as duas condições tem prioridade. A Aprendizagem Comercial segue os critérios da Lei nº 10.097/2000.'],
  ['Como calcular a renda familiar por pessoa?', <p>Some a renda bruta de todos os integrantes do grupo familiar e divida pelo número de pessoas, incluindo quem não recebe renda. Conte você e os parentes que moram no mesmo endereço e compartilham a renda da casa: pais, padrastos, cônjuge ou companheiro, filhos, enteados, irmãos e avós. Se a média ficar em até dois salários mínimos federais, você pode concorrer a uma vaga. Use a <a href="#psg-calculator">calculadora de renda familiar</a> para conferir.</p>],
  ['Como me inscrevo?', <p>Entre em contato com o <a href={routeHref(links.units)}>Senac da sua região</a> para conhecer a programação e escolher curso, turno e endereço. Siga as instruções de pré-inscrição no <a href={routeHref(links.notices)}>edital da turma</a>.</p>],
  ['Existe seleção?', 'Sim. A participação depende de renda familiar por pessoa de até dois salários mínimos federais, CPF e documentos que comprovam os requisitos do curso e as informações do cadastro. Estudantes ou egressos da educação básica que também sejam trabalhadores têm prioridade, estejam empregados ou desempregados. A falta de qualquer documento exigido impede a matrícula.'],
  ['O que preciso para efetivar a matrícula?', <>
    <p>Atenda aos requisitos do PSG e do curso. No ato da matrícula, o Departamento Regional confere e recolhe a documentação informada na inscrição. Apresente o CPF e os demais comprovantes exigidos.</p>
    <p>Para cursos de aperfeiçoamento, apresente um dos seguintes comprovantes:</p>
    <ul>
      <li>Certificado de curso de qualificação profissional.</li>
      <li>Registro da ocupação na carteira de trabalho.</li>
      <li>Declaração da empresa empregadora.</li>
      <li>Autodeclaração de trabalho ou experiência profissional.</li>
    </ul>
    <p>O aluno ou seu responsável legal assina a autodeclaração de renda e o termo de compromisso, que define as regras a cumprir.</p>
    <p>Nos cursos de formação inicial e continuada a distância, preencha os formulários com os dados dos documentos solicitados e confirme o aceite durante a inscrição. Ao aceitar, você assume responsabilidade pelas informações fornecidas. Depois de comprovar os requisitos, sua matrícula será processada e a confirmação chegará ao e-mail cadastrado.</p>
  </>],
  ['Os documentos são devolvidos?', 'Os originais são devolvidos após a triagem e a matrícula, exceto o comprovante de escolaridade. Confira a orientação do edital.'],
  ['O que acontece se eu não frequentar o curso?', 'Na matrícula, o candidato ou seu responsável legal assina um termo que define as regras e as consequências da desistência sem justificativa. Abandonar o curso sem justificativa pode cancelar a matrícula e impedir uma nova solicitação de vaga no mesmo exercício.'],
  ['Os cursos gratuitos são diferentes dos pagos?', 'Os cursos gratuitos e pagos têm a mesma qualidade, o mesmo conteúdo, a mesma carga horária e o mesmo material didático.'],
  ['Posso fazer mais de um curso?', 'É possível cursar duas formações no mesmo período em turnos diferentes. Confira as condições do edital.'],
];

export function PsgApprenticeship() {
  return <section aria-labelledby="psg-learning">
    <h2 id="psg-learning" tabIndex={-1}>Aprendizagem Comercial</h2>
    <div className="psg-apprentice-intro">
      <img src={publicUrl('/assets/courses-fresh/7414048.webp')} width="640" height="420" loading="lazy" decoding="async" alt="Grupo troca ideias e trabalha em conjunto ao redor de uma mesa." />
      <div className="psg-prose">
        <p>A Aprendizagem Profissional Comercial faz parte do PSG em todo o país. A Lei nº 10.097/2000 e as demais normas aplicáveis estabelecem as obrigações das empresas na contratação de aprendizes.</p>
        <p>A empresa contrata o jovem e o inscreve no Senac. A formação combina educação básica, aulas no Senac e prática na empresa. O programa abrange diferentes ocupações e desenvolve competências para o trabalho e para a cidadania, com fundamentos técnicos e científicos.</p>
      </div>
    </div>
    <div className="psg-disclosures psg-prose">
      <details>
        <summary>Como a empresa participa</summary>
        <p>Depois de firmar o contrato de aprendizagem, entre em contato com a <a href={routeHref(links.units)}>unidade do Senac</a> em que deseja matricular o jovem para confirmar as turmas, o calendário e os documentos exigidos. O curso é integralmente gratuito para empresas do comércio de bens, serviços e turismo.</p>
        <p><strong>Documentos da empresa contratante</strong></p>
        <ul>
          <li>Uma via do contrato de aprendizagem para o Senac.</li>
          <li>Cópia da Guia GFIP, solicitada pela unidade quando a empresa contribuinte não estiver cadastrada no Sistema de Acordos e Empresas Contribuintes.</li>
          <li>Cronograma para o Plano de Atividades.</li>
        </ul>
        <p>Para dúvidas sobre o contrato, consulte o <a href="https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/aprendizagem-profissional/arquivos-aprendizagem-profissional/manual-da-aprendizagem-profissional.pdf/view">Manual da Aprendizagem Profissional do Ministério do Trabalho e Emprego</a>.</p>
      </details>
      <details>
        <summary>Como o jovem participa</summary>
        <p>Procure uma empresa que esteja contratando aprendizes e participe da seleção. Se for contratado, a empresa faz sua inscrição na unidade do Senac. Se você ainda não concluiu o ensino médio, esteja matriculado e frequente a escola regular. Confira também os requisitos da vaga. Em geral, a faixa etária vai dos 14 anos até antes de completar 24. Para pessoas com deficiência, não há limite máximo de idade.</p>
        <p><strong>Documentos do aprendiz</strong></p>
        <ul>
          <li>Cópia simples do RG.</li>
          <li>Declaração original de matrícula no ensino fundamental ou médio com o horário das aulas, ou cópia autenticada do histórico de conclusão do ensino médio.</li>
          <li>CPF e comprovante de residência.</li>
          <li>Carteira de Trabalho e Previdência Social (CTPS), com identificação, foto e registro do contrato de aprendizagem.</li>
        </ul>
        <p>Para conhecer outras oportunidades de trabalho, acesse o <a href={routeHref(links.opportunities)}>Banco de Oportunidades</a>.</p>
      </details>
    </div>
  </section>;
}

export function PsgQuestions() {
  return <section aria-labelledby="psg-faq">
    <h2 id="psg-faq" tabIndex={-1}>Perguntas frequentes</h2>
    <div className="psg-disclosures psg-prose">
      {questions.map(([question, answer]) => <details key={question}>
        <summary>{question}</summary>
        {typeof answer === 'string' ? <p>{answer}</p> : answer}
      </details>)}
    </div>
  </section>;
}
