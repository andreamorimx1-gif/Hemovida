-- Reconstruído a partir da documentação do banco. Uso: SOMENTE testes locais.
CREATE TYPE tipo_sg AS ENUM ('A+','A-','B+','B-','AB+','AB-','O+','O-');
CREATE TABLE doadores (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome VARCHAR(150) NOT NULL CHECK (LENGTH(TRIM(nome)) > 0),
  cpf VARCHAR(11) NOT NULL UNIQUE CHECK (cpf ~ '^[0-9]{11}$'),
  tipo_sanguineo VARCHAR(3) NOT NULL CHECK (tipo_sanguineo IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  contato VARCHAR(100) NOT NULL CHECK (LENGTH(TRIM(contato)) > 0));
CREATE TABLE pacientes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome TEXT NOT NULL CHECK (LENGTH(TRIM(nome)) > 0),
  documento TEXT NOT NULL UNIQUE CHECK (LENGTH(TRIM(documento)) > 0),
  tipo_sanguineo VARCHAR(3) NOT NULL CHECK (tipo_sanguineo IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  unidade_saude TEXT NOT NULL CHECK (LENGTH(TRIM(unidade_saude)) > 0),
  criado_em TIMESTAMPTZ DEFAULT now());
CREATE TABLE bolsas_sangue (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tipo VARCHAR(3) NOT NULL CHECK (tipo IN ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  volume_ml INTEGER NOT NULL CHECK (volume_ml > 0 AND volume_ml <= 450),
  status VARCHAR(20) NOT NULL DEFAULT 'disponivel' CHECK (status IN ('disponivel','utilizada','descartada')),
  doador_id BIGINT NOT NULL REFERENCES doadores(id) ON UPDATE CASCADE ON DELETE RESTRICT,
  data_doacao DATE NOT NULL,
  data_validade DATE NOT NULL,
  motivo_baixa TEXT,
  CHECK (data_validade > data_doacao),
  CHECK (status = 'disponivel' OR NULLIF(TRIM(motivo_baixa), '') IS NOT NULL));
CREATE FUNCTION descartar_bolsa_antiga() RETURNS trigger AS $$
BEGIN
  IF NEW.status = 'disponivel' AND CURRENT_DATE - NEW.data_doacao > 35 THEN
    NEW.status := 'descartada';
    IF NULLIF(TRIM(NEW.motivo_baixa), '') IS NULL THEN NEW.motivo_baixa := 'Descarte automático: mais de 35 dias'; END IF;
  END IF;
  RETURN NEW;
END $$ LANGUAGE plpgsql;
CREATE TRIGGER trg_descarte BEFORE INSERT OR UPDATE OF status, data_doacao, motivo_baixa
  ON bolsas_sangue FOR EACH ROW EXECUTE FUNCTION descartar_bolsa_antiga();
CREATE TABLE solicitacoes_sangue (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY);
CREATE TABLE transfusoes (id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY);
ALTER TABLE doadores ENABLE ROW LEVEL SECURITY; ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bolsas_sangue ENABLE ROW LEVEL SECURITY; ALTER TABLE solicitacoes_sangue ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfusoes ENABLE ROW LEVEL SECURITY;
