const checkpointQuestions = {
  "6": {
    "number": 1,
    "name": "O produto",
    "title": "O que você faria?",
    "description": "Uma cliente possui um consignado ativo no Itaú e quer reorganizar o contrato, com possibilidade de troco. Qual modalidade deve ser avaliada?",
    "options": [
      "Nova concessão",
      "Refinanciamento",
      "Portabilidade ataque"
    ],
    "correct": 1,
    "feedback": [
      "A nova concessão utiliza margem disponível para um novo empréstimo.",
      "Isso! O refin substitui o contrato ativo e pode liberar crédito adicional.",
      "A portabilidade ataque transfere contrato de outro banco."
    ]
  },
  "14": {
    "number": 2,
    "name": "Margem e regras",
    "title": "O que você faria?",
    "description": "O Hiscon mostra margem zerada. Qual é a orientação correta?",
    "options": [
      "Oferecer nova concessão normalmente",
      "Avaliar portabilidade, conforme demais critérios",
      "Prometer refinanciamento com troco"
    ],
    "correct": 1,
    "feedback": [
      "Nova concessão exige margem disponível.",
      "Correto. A portabilidade admite margem zero ou positiva.",
      "Refin exige margem disponível; não prometa troco."
    ]
  },
  "25": {
    "number": 3,
    "name": "Jornada de contratação",
    "title": "O que você faria?",
    "description": "O cliente desbloqueou o benefício e formalizou a proposta, mas o dinheiro não caiu. O que você verifica primeiro?",
    "options": [
      "Se falta a confirmação no Meu INSS",
      "Se é necessário contratar o seguro",
      "Se deve refazer o consentimento automaticamente"
    ],
    "correct": 0,
    "feedback": [
      "Exatamente. A anuência é necessária; depois vêm a averbação e a liberação.",
      "O seguro é opcional e não condiciona o crédito.",
      "Verifique o status da proposta e a anuência antes de orientar outra etapa."
    ]
  },
  "31": {
    "number": 4,
    "name": "Portabilidade",
    "title": "O que você faria?",
    "description": "O cliente quer transferir 3 contratos de outros bancos em uma única portabilidade. Como orientar?",
    "options": [
      "Unificar todos na mesma operação",
      "Tratar um contrato por operação",
      "Impedir a transferência"
    ],
    "correct": 1,
    "feedback": [
      "A unificação é característica do refin, não da portabilidade.",
      "Certo! A portabilidade trata um contrato por operação.",
      "O cliente tem liberdade para decidir pela portabilidade."
    ]
  },
  "36": {
    "number": 5,
    "name": "Seguro prestamista",
    "title": "O que você faria?",
    "description": "O cliente acredita que precisa contratar o seguro para receber o consignado. Qual resposta é adequada?",
    "options": [
      "O seguro é obrigatório",
      "O seguro é opcional e tem formalização separada",
      "O seguro usa parte da margem consignável"
    ],
    "correct": 1,
    "feedback": [
      "Não condicione o crédito ao seguro.",
      "Isso! O cliente decide, com informação clara e formalização própria.",
      "O seguro é cobrado por débito em conta e não consome margem."
    ]
  },
  "39": {
    "number": 6,
    "name": "Prática e conclusão",
    "title": "Caso 1 · Oferta estimada",
    "description": "O benefício de Ana estava bloqueado. Após desbloqueá-lo, o valor disponível ficou menor. O que explicar?",
    "options": [
      "O valor original é garantido",
      "O sistema recalculou para baixo conforme a margem real",
      "A cliente deve contratar um seguro para manter o valor"
    ],
    "correct": 1,
    "feedback": [
      "Nunca prometa valor estimado.",
      "Correto. A CCB prevê esse recálculo e não exige nova assinatura nesse caso.",
      "Seguro não é requisito para crédito."
    ]
  },
  "40": {
    "number": 7,
    "name": "Prática e conclusão",
    "title": "Caso 2 · Benefício bloqueado",
    "description": "José mudou o domicílio bancário do benefício há 20 dias. Ele quer contratar hoje. O que fazer?",
    "options": [
      "Pedir que outra pessoa faça o desbloqueio",
      "Gerar o crédito como se não houvesse bloqueio",
      "Explicar o bloqueio de 60 dias e orientar o próximo passo"
    ],
    "correct": 2,
    "feedback": [
      "O beneficiário deve conduzir o desbloqueio.",
      "O bloqueio impede a contratação nesse período.",
      "Isso. Acompanhe o prazo e explique a jornada com clareza."
    ]
  },
  "41": {
    "number": 8,
    "name": "Prática e conclusão",
    "title": "Caso 3 · Acompanhamento",
    "description": "A proposta está pendente de anuência e o prazo está acabando. Como agir?",
    "options": [
      "Orientar o próprio cliente a confirmar no Meu INSS e acompanhar pelo iClientes",
      "Confirmar a operação em nome do cliente",
      "Cancelar pela Visão Agência"
    ],
    "correct": 0,
    "feedback": [
      "Certo. A anuência é do beneficiário; acompanhe o status e dê retorno.",
      "A anuência nunca deve ser feita pelo AN.",
      "A Visão Agência é somente consulta."
    ]
  },
  "42": {
    "number": 9,
    "name": "Prática e conclusão",
    "title": "Caso 4 · Retenção",
    "description": "Uma cliente recusou a contraproposta de retenção. Qual é a conduta adequada?",
    "options": [
      "Impedir a saída do contrato",
      "Respeitar a decisão e seguir a jornada de portabilidade",
      "Condicionar a saída ao seguro"
    ],
    "correct": 1,
    "feedback": [
      "O banco não pode impedir a portabilidade.",
      "Perfeito. A escolha é sempre da cliente.",
      "O seguro não condiciona a decisão de portabilidade."
    ]
  }
};
