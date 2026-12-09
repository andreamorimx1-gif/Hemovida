CREATE TABLE IF NOT EXISTS public.doadores (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nome VARCHAR(150) NOT NULL,

    cpf VARCHAR(11) NOT NULL UNIQUE,

    tipo_sanguineo VARCHAR(3) NOT NULL,

    contato VARCHAR(100) NOT NULL,

    CONSTRAINT chk_doadores_nome
        CHECK (LENGTH(TRIM(nome)) > 0),

    CONSTRAINT chk_doadores_cpf
        CHECK (cpf ~ '^[0-9]{11}$'),

    CONSTRAINT chk_doadores_tipo_sanguineo
        CHECK (
            tipo_sanguineo IN (
                'A+', 'A-',
                'B+', 'B-',
                'AB+', 'AB-',
                'O+', 'O-'
            )
        ),

    CONSTRAINT chk_doadores_contato
        CHECK (LENGTH(TRIM(contato)) > 0)
);

CREATE TABLE IF NOT EXISTS public.bolsas_sangue (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    tipo VARCHAR(3) NOT NULL,

    volume_ml INTEGER NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'disponivel',

    doador_id BIGINT NOT NULL,

    data_doacao DATE NOT NULL,

    data_validade DATE NOT NULL,

    motivo_baixa TEXT,

    CONSTRAINT chk_bolsas_tipo
        CHECK (
            tipo IN (
                'A+', 'A-',
                'B+', 'B-',
                'AB+', 'AB-',
                'O+', 'O-'
            )
        ),

    CONSTRAINT chk_bolsas_volume
        CHECK (volume_ml > 0 AND volume_ml <= 450),

    CONSTRAINT chk_bolsas_status
        CHECK (
            status IN (
                'disponivel',
                'utilizada',
                'descartada'
            )
        ),

    CONSTRAINT chk_bolsas_validade
        CHECK (data_validade > data_doacao),

    CONSTRAINT chk_bolsas_motivo_baixa
        CHECK (
            status = 'disponivel'
            OR NULLIF(TRIM(motivo_baixa), '') IS NOT NULL
        )
);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'fk_bolsas_doador'
          AND conrelid = 'public.bolsas_sangue'::regclass
    ) THEN
        ALTER TABLE public.bolsas_sangue
            ADD CONSTRAINT fk_bolsas_doador
            FOREIGN KEY (doador_id)
            REFERENCES public.doadores(id)
            ON UPDATE CASCADE
            ON DELETE RESTRICT;
    END IF;
END
$$;

-- Bloqueia o acesso pela chave pública; o back-end usa a chave secreta
ALTER TABLE public.doadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bolsas_sangue ENABLE ROW LEVEL SECURITY;

-- Regra de negócio no banco: bolsa disponível com mais de 35 dias de coleta é descartada
-- automaticamente (a API e a classe BolsaSangue usam o mesmo prazo de validade).
CREATE OR REPLACE FUNCTION public.descartar_bolsa_antiga() RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'disponivel' AND CURRENT_DATE - NEW.data_doacao > 35 THEN
    NEW.status := 'descartada';
    IF NULLIF(TRIM(NEW.motivo_baixa), '') IS NULL THEN
      NEW.motivo_baixa := 'DESCARTE_TECNICO';
    END IF;
  END IF;
  RETURN NEW;
END
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_descarte ON public.bolsas_sangue;
CREATE TRIGGER trg_descarte
  BEFORE INSERT OR UPDATE OF status, data_doacao, motivo_baixa
  ON public.bolsas_sangue
  FOR EACH ROW EXECUTE FUNCTION public.descartar_bolsa_antiga();
