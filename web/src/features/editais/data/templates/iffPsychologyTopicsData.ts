export interface IffPsychologyContent {
    title: string;
    importance: 'pouco' | 'normal' | 'muita';
}

export interface IffPsychologyTopic {
    name: string;
    notebookColor: 'azul' | 'amarelo' | 'vermelho' | 'verde' | 'rosa' | 'preto';
    difficulty: 'facil' | 'medio' | 'dificil';
    editalId: string;
    contents: IffPsychologyContent[];
}

export const iffPsychologyTopicsData: IffPsychologyTopic[] = [
    {
        name: "Língua Portuguesa",
        notebookColor: "azul",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Compreensão e interpretação de texto", importance: "muita" },
            { title: "Tipologia e gêneros textuais", importance: "normal" },
            { title: "Figuras de linguagem", importance: "normal" },
            { title: "Significação de palavras e expressões", importance: "normal" },
            { title: "Sinonímia e antonímia", importance: "normal" },
            { title: "Ortografia", importance: "muita" },
            { title: "Acentuação gráfica", importance: "muita" },
            { title: "Uso da crase", importance: "muita" },
            { title: "Morfologia: classes de palavras variáveis e invariáveis e seus empregos no texto", importance: "muita" },
            { title: "Locuções verbais (perífrases verbais)", importance: "normal" },
            { title: "Funções do “que” e do “se”", importance: "normal" },
            { title: "Formação de palavras", importance: "normal" },
            { title: "Elementos de comunicação", importance: "pouco" },
            { title: "Sintaxe: relações sintático-semânticas entre orações, períodos ou parágrafos", importance: "muita" },
            { title: "Período simples", importance: "muita" },
            { title: "Período composto por coordenação e subordinação", importance: "muita" },
            { title: "Concordância verbal e nominal", importance: "muita" },
            { title: "Regência verbal e nominal", importance: "muita" },
            { title: "Colocação pronominal", importance: "normal" },
            { title: "Emprego dos sinais de pontuação e sua função no texto", importance: "muita" },
            { title: "Elementos de coesão", importance: "muita" },
            { title: "Função textual dos vocábulos", importance: "normal" },
            { title: "Variação linguística", importance: "normal" },
            { title: "Redação de correspondências oficiais", importance: "normal" }
        ]
    },
    {
        name: "Legislação",
        notebookColor: "amarelo",
        difficulty: "dificil",
        editalId: "iff-psicologo",
        contents: [
            { title: "Constituição Federal de 1988: direitos e garantias fundamentais (art. 5º)", importance: "muita" },
            { title: "Constituição Federal: Administração Pública (arts. 37 a 41)", importance: "muita" },
            { title: "Constituição Federal: educação, cultura e desporto (arts. 205 a 217)", importance: "muita" },
            { title: "Constituição Federal: ciência, tecnologia e inovação (arts. 218, 219-A e 219-B)", importance: "normal" },
            { title: "Lei nº 8.112/1990: provimento, vacância, remoção, redistribuição e substituição (arts. 5º a 39)", importance: "muita" },
            { title: "Lei nº 8.112/1990: direitos e vantagens (arts. 40 a 115)", importance: "muita" },
            { title: "Lei nº 8.112/1990: regime disciplinar (arts. 116 a 142)", importance: "muita" },
            { title: "Lei nº 8.112/1990: processo administrativo disciplinar (arts. 143 a 182)", importance: "muita" },
            { title: "Lei nº 11.091/2005: Plano de Carreira dos Cargos Técnico-Administrativos em Educação (PCCTAE)", importance: "muita" },
            { title: "Lei nº 11.892/2008: Rede Federal de Educação Profissional, Científica e Tecnológica e Institutos Federais", importance: "muita" },
            { title: "Lei nº 9.394/1996 (LDB): educação profissional e tecnológica (arts. 39 a 42)", importance: "muita" },
            { title: "Lei nº 9.394/1996 (LDB): educação superior (arts. 43 a 57)", importance: "muita" },
            { title: "Lei nº 9.784/1999: processo administrativo no âmbito da Administração Pública Federal", importance: "muita" },
            { title: "Lei nº 8.429/1992, com alterações da Lei nº 14.230/2021: improbidade administrativa", importance: "muita" },
            { title: "Lei nº 12.527/2011: Lei de Acesso à Informação (LAI)", importance: "muita" },
            { title: "Lei nº 13.709/2018: Lei Geral de Proteção de Dados (LGPD)", importance: "muita" },
            { title: "Lei nº 14.133/2021: disposições gerais, modalidades de licitação e contratação direta", importance: "normal" },
            { title: "Decreto nº 1.171/1994: Código de Ética Profissional do Servidor Público Civil do Poder Executivo Federal", importance: "muita" },
            { title: "Decreto nº 6.029/2007: Sistema de Gestão da Ética do Poder Executivo Federal", importance: "normal" },
            { title: "Lei nº 13.146/2015: Estatuto da Pessoa com Deficiência", importance: "muita" },
            { title: "Lei nº 10.098/2000: normas gerais e critérios básicos para promoção da acessibilidade", importance: "normal" },
            { title: "Decreto nº 5.296/2004: regulamentação das normas de acessibilidade", importance: "normal" },
            { title: "Lei nº 10.436/2002: Língua Brasileira de Sinais (Libras)", importance: "normal" },
            { title: "Decreto nº 5.626/2005: regulamentação da Libras", importance: "normal" },
            { title: "Lei nº 12.711/2012, com alterações da Lei nº 14.723/2023: reserva de vagas nas instituições federais de ensino", importance: "normal" },
            { title: "Lei nº 8.069/1990: Estatuto da Criança e do Adolescente (ECA)", importance: "muita" },
            { title: "Lei nº 10.861/2004: Sistema Nacional de Avaliação da Educação Superior (SINAES)", importance: "normal" },
            { title: "Decreto nº 9.235/2017: regulação, supervisão e avaliação das instituições e cursos de educação superior", importance: "normal" }
        ]
    },
    {
        name: "Ética e Legislação Profissional",
        notebookColor: "amarelo",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Ética profissional do psicólogo", importance: "muita" },
            { title: "Bioética", importance: "normal" },
            { title: "Código de Ética Profissional do Psicólogo (Resolução CFP nº 010/2005)", importance: "muita" },
            { title: "Atuação do psicólogo escolar e educacional: Resolução CFP nº 23/2022", importance: "muita" },
            { title: "Atualizações da Resolução CFP nº 23/2022 pela Resolução CFP nº 17/2025", importance: "muita" },
            { title: "Elaboração de documentos psicológicos: Resolução CFP nº 06/2019", importance: "muita" },
            { title: "Prontuários e registros psicológicos: Resolução CFP nº 01/2009", importance: "muita" }
        ]
    },
    {
        name: "Políticas Públicas de Saúde e Educação",
        notebookColor: "verde",
        difficulty: "dificil",
        editalId: "iff-psicologo",
        contents: [
            { title: "Sistema Único de Saúde (SUS): princípios e diretrizes", importance: "muita" },
            { title: "SUS: organização, planejamento e participação social", importance: "muita" },
            { title: "SUS: políticas públicas", importance: "muita" },
            { title: "Lei nº 8.080/1990", importance: "muita" },
            { title: "Lei nº 8.142/1990", importance: "muita" },
            { title: "Decreto nº 7.508/2011", importance: "normal" },
            { title: "Emenda Constitucional nº 29/2000", importance: "normal" },
            { title: "Política Nacional de Assistência Estudantil (PNAES): Lei nº 14.914/2024", importance: "muita" },
            { title: "Estatuto da Juventude: Lei nº 12.852/2013", importance: "normal" },
            { title: "Estatuto da Pessoa com Deficiência: Lei nº 13.146/2015 e atualização pela Lei nº 14.863/2024", importance: "muita" },
            { title: "Estatuto da Igualdade Racial: Lei nº 12.288/2010", importance: "normal" },
            { title: "Lei de Diretrizes e Bases da Educação Nacional (LDB): Lei nº 9.394/1996", importance: "muita" }
        ]
    },
    {
        name: "Saúde, Adoecimento e Promoção da Saúde",
        notebookColor: "verde",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Concepções de saúde e doença", importance: "muita" },
            { title: "Processo saúde-doença", importance: "muita" },
            { title: "Adoecimento crônico e agudo", importance: "normal" },
            { title: "Impacto do adoecimento e da hospitalização", importance: "normal" },
            { title: "Promoção da saúde", importance: "muita" },
            { title: "Prevenção", importance: "muita" },
            { title: "Reabilitação", importance: "normal" },
            { title: "Redução de danos", importance: "muita" },
            { title: "Enfrentamento da doença e adesão ao tratamento", importance: "muita" },
            { title: "Manejo do estresse e da dor", importance: "normal" },
            { title: "Estilos de enfrentamento", importance: "normal" }
        ]
    },
    {
        name: "Saúde Mental e Psicopatologia",
        notebookColor: "vermelho",
        difficulty: "dificil",
        editalId: "iff-psicologo",
        contents: [
            { title: "Saúde mental: normal e patológico", importance: "muita" },
            { title: "Contribuições da psicologia e da psiquiatria para a saúde mental", importance: "normal" },
            { title: "Psicopatologia: neuroses, psicoses e perversões", importance: "muita" },
            { title: "Produção de sintomas e estruturas clínicas", importance: "muita" },
            { title: "Transtornos do humor", importance: "muita" },
            { title: "Transtornos de ansiedade", importance: "muita" },
            { title: "Transtornos depressivos", importance: "muita" },
            { title: "Transtornos fóbicos", importance: "normal" },
            { title: "Estresse pós-traumático", importance: "normal" },
            { title: "Transtornos somatoformes", importance: "normal" },
            { title: "Transtornos psicossomáticos", importance: "normal" },
            { title: "Esquizofrenia e outros transtornos psicóticos", importance: "muita" },
            { title: "Dependência química: prevenção e tratamento", importance: "muita" },
            { title: "Políticas públicas relacionadas ao álcool, tabaco e outras drogas", importance: "muita" }
        ]
    },
    {
        name: "Avaliação Psicológica e Psicodiagnóstico",
        notebookColor: "azul",
        difficulty: "dificil",
        editalId: "iff-psicologo",
        contents: [
            { title: "Avaliação psicológica: fundamentos e funções", importance: "muita" },
            { title: "Avaliação psicológica: etapas e limites éticos", importance: "muita" },
            { title: "Psicodiagnóstico", importance: "muita" },
            { title: "Entrevistas no processo de psicodiagnóstico", importance: "muita" },
            { title: "Testes e instrumentos psicológicos", importance: "muita" },
            { title: "Diagnóstico diferencial", importance: "muita" },
            { title: "Técnicas de entrevista clínica e institucional", importance: "muita" },
            { title: "Observação clínica e institucional", importance: "normal" },
            { title: "Elaboração de laudos, pareceres e relatórios", importance: "muita" },
            { title: "Estudos de caso e documentos psicológicos", importance: "muita" }
        ]
    },
    {
        name: "Psicoterapia e Abordagens Teóricas",
        notebookColor: "rosa",
        difficulty: "dificil",
        editalId: "iff-psicologo",
        contents: [
            { title: "Psicoterapia: intervenções individuais, grupais e familiares", importance: "muita" },
            { title: "Critérios de indicação das intervenções psicoterápicas", importance: "normal" },
            { title: "Teorias e técnicas psicoterápicas", importance: "muita" },
            { title: "Psicanálise: Freud", importance: "muita" },
            { title: "Psicanálise: Melanie Klein", importance: "normal" },
            { title: "Psicanálise: Winnicott", importance: "normal" },
            { title: "Psicanálise: Lacan", importance: "normal" },
            { title: "Análise do Comportamento: Skinner", importance: "muita" },
            { title: "Abordagem Cognitivo-Comportamental: Beck", importance: "muita" },
            { title: "Abordagem Humanista-Existencial: Rogers e Perls", importance: "muita" },
            { title: "Atualizações das abordagens teóricas em psicologia", importance: "normal" },
            { title: "Grupos terapêuticos e grupos operativos", importance: "muita" },
            { title: "Intervenções psicossociais", importance: "muita" },
            { title: "Estratégias de intervenção psicológica em diferentes contextos institucionais", importance: "muita" }
        ]
    },
    {
        name: "Psicologia do Desenvolvimento e da Aprendizagem",
        notebookColor: "rosa",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Psicologia do desenvolvimento: infância", importance: "muita" },
            { title: "Psicologia do desenvolvimento: adolescência e juventude", importance: "muita" },
            { title: "Psicologia do desenvolvimento: vida adulta", importance: "normal" },
            { title: "Processos psicológicos da aprendizagem", importance: "muita" },
            { title: "Motivação, afetos e emoções nos processos de aprendizagem", importance: "muita" },
            { title: "Expectativas e estratégias de aprendizagem", importance: "normal" },
            { title: "Teoria do desenvolvimento e da aprendizagem de Piaget", importance: "muita" },
            { title: "Teoria do desenvolvimento e da aprendizagem de Vygotsky", importance: "muita" },
            { title: "Alfabetização e letramento", importance: "normal" },
            { title: "Base Nacional Comum Curricular (BNCC)", importance: "normal" },
            { title: "Modalidades de ensino-aprendizagem: projetos didáticos", importance: "normal" },
            { title: "Análise de erros e reorientação pedagógica", importance: "normal" },
            { title: "Avaliação diagnóstica e formativa do processo de ensino-aprendizagem", importance: "muita" },
            { title: "Avaliação institucional e educacional", importance: "normal" }
        ]
    },
    {
        name: "Psicologia Escolar e Educacional",
        notebookColor: "azul",
        difficulty: "dificil",
        editalId: "iff-psicologo",
        contents: [
            { title: "Psicologia educacional e escolar: fundamentos", importance: "muita" },
            { title: "Campos de atuação e práticas institucionais da psicologia escolar", importance: "muita" },
            { title: "Psicologia escolar no ensino básico", importance: "normal" },
            { title: "Psicologia escolar no ensino técnico", importance: "muita" },
            { title: "Psicologia escolar no ensino superior", importance: "muita" },
            { title: "Demandas e intervenções em contextos escolares e educacionais", importance: "muita" },
            { title: "Gestão democrática", importance: "normal" },
            { title: "Projeto Político-Pedagógico (PPP)", importance: "muita" },
            { title: "Trabalho em equipe multiprofissional", importance: "muita" },
            { title: "Mediação de conflitos no contexto escolar e institucional", importance: "muita" },
            { title: "Convivência escolar", importance: "normal" },
            { title: "Comunicação não-violenta (CNV)", importance: "normal" },
            { title: "Orientação profissional e vocacional", importance: "normal" }
        ]
    },
    {
        name: "Inclusão, Diversidade e Direitos Humanos",
        notebookColor: "amarelo",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Psicologia e processos de inclusão nas instituições de ensino", importance: "muita" },
            { title: "Educação especial na perspectiva inclusiva", importance: "muita" },
            { title: "Distúrbios e transtornos de aprendizagem", importance: "muita" },
            { title: "Dislexia", importance: "normal" },
            { title: "Discalculia", importance: "normal" },
            { title: "Disgrafia e disortografia", importance: "normal" },
            { title: "Disartria", importance: "pouco" },
            { title: "Transtorno do Déficit de Atenção e Hiperatividade (TDAH)", importance: "muita" },
            { title: "Outros distúrbios e transtornos de aprendizagem", importance: "normal" },
            { title: "Políticas de ações afirmativas: indígenas e quilombolas", importance: "normal" },
            { title: "Políticas de ações afirmativas étnico-raciais e outras", importance: "normal" },
            { title: "Diversidade e equidade no contexto educacional e institucional", importance: "muita" },
            { title: "Direitos humanos no contexto educacional e institucional", importance: "muita" }
        ]
    },
    {
        name: "Psicologia Institucional, Organizacional e do Trabalho",
        notebookColor: "verde",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Psicologia organizacional e do trabalho", importance: "muita" },
            { title: "Cultura organizacional", importance: "muita" },
            { title: "Clima organizacional", importance: "muita" },
            { title: "Mudança organizacional", importance: "normal" },
            { title: "Motivação e satisfação no trabalho", importance: "muita" },
            { title: "Relações interpessoais no trabalho", importance: "muita" },
            { title: "Saúde do trabalhador", importance: "muita" },
            { title: "Condições de trabalho e adoecimento", importance: "muita" },
            { title: "Acidentes de trabalho e prevenção", importance: "normal" },
            { title: "Atuação do psicólogo em equipes multiprofissionais", importance: "muita" },
            { title: "Desenvolvimento de pessoas", importance: "muita" },
            { title: "Seleção e acompanhamento de pessoas", importance: "normal" },
            { title: "Capacitação de pessoas", importance: "normal" }
        ]
    },
    {
        name: "Educação, Pesquisa e Tecnologias",
        notebookColor: "preto",
        difficulty: "medio",
        editalId: "iff-psicologo",
        contents: [
            { title: "Indissociabilidade entre ensino, pesquisa e extensão", importance: "muita" },
            { title: "Curricularização da extensão", importance: "normal" },
            { title: "Pesquisa como princípio educativo", importance: "normal" },
            { title: "Educação Ambiental", importance: "normal" },
            { title: "Educação de Jovens e Adultos (EJA)", importance: "normal" },
            { title: "Educação a Distância: aspectos legais e pedagógicos", importance: "normal" },
            { title: "Uso de tecnologias digitais no contexto educacional e institucional", importance: "muita" },
            { title: "Noções de informática institucional", importance: "normal" },
            { title: "Ferramentas digitais de trabalho", importance: "normal" }
        ]
    }
];
