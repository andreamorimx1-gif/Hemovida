-- Massa de dados sintéticos para a demonstração (pode ser executada mais de uma vez).
-- Execute depois de init.sql. Todos os nomes, CPFs e contatos são FICTÍCIOS.

-- 8 doadores aptos, um para cada tipagem (todos com aceite de privacidade, exigido pela API no cadastro)
INSERT INTO public.doadores (nome, cpf, tipo_sanguineo, contato) VALUES
 ('Ana Teste',      '11122233396', 'A+',  'ana@exemplo.com'),
 ('Bruno Teste',    '22233344405', 'O-',  'bruno@exemplo.com'),
 ('Carla Teste',    '33344455508', 'B+',  '(11) 90000-0003'),
 ('Diego Teste',    '44455566619', 'AB+', 'diego@exemplo.com'),
 ('Elisa Teste',    '55566677720', 'O+',  '(11) 90000-0005'),
 ('Fabio Teste',    '66677788830', 'A-',  'fabio@exemplo.com'),
 ('Gabriela Teste', '77788899941', 'B-',  '(11) 90000-0007'),
 ('Hugo Teste',     '12345678062', 'AB-', 'hugo@exemplo.com')
ON CONFLICT (cpf) DO NOTHING;

-- Bolsas: validade = data da doação + 35 dias.
--   Cenário regular : bolsas válidas distribuídas pelos 8 tipos (idade em dias)
--   Cenário de alerta: bolsa que vence em 3 dias (idade 32) e outra que vence amanhã (idade 34)
--   Exceção/baixas  : uma bolsa descartada por vencimento e uma utilizada em cirurgia
INSERT INTO public.bolsas_sangue (tipo, volume_ml, status, doador_id, data_doacao, data_validade, motivo_baixa)
SELECT d.tipo_sanguineo, v.volume, v.status, d.id,
       CURRENT_DATE - v.idade, CURRENT_DATE - v.idade + 35, v.motivo
FROM (VALUES
 ('11122233396', 450, 'disponivel', 2,  NULL),               -- A+  regular
 ('22233344405', 450, 'disponivel', 5,  NULL),               -- O-  regular
 ('33344455508', 420, 'disponivel', 7,  NULL),               -- B+  regular
 ('44455566619', 450, 'disponivel', 10, NULL),               -- AB+ regular
 ('55566677720', 450, 'disponivel', 3,  NULL),               -- O+  regular
 ('66677788830', 400, 'disponivel', 12, NULL),               -- A-  regular
 ('77788899941', 450, 'disponivel', 8,  NULL),               -- B-  regular
 ('12345678062', 450, 'disponivel', 1,  NULL),               -- AB- regular
 ('22233344405', 450, 'disponivel', 32, NULL),               -- O-  ALERTA: vence em 3 dias
 ('11122233396', 450, 'disponivel', 34, NULL),               -- A+  ALERTA: vence amanhã
 ('55566677720', 450, 'descartada', 40, 'DESCARTE_TECNICO'), -- O+  descarte por vencimento
 ('33344455508', 450, 'utilizada',  15, 'UTILIZACAO_CIRURGICA') -- B+ saída cirúrgica
) AS v(cpf, volume, status, idade, motivo)
JOIN public.doadores d ON d.cpf = v.cpf
WHERE NOT EXISTS (
  SELECT 1 FROM public.bolsas_sangue b
  WHERE b.doador_id = d.id AND b.data_doacao = CURRENT_DATE - v.idade
);
