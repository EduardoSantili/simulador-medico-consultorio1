import type { ClinicalCase } from "./types"

// Casos curados para começar rápido. O gerador de "casos infinitos" cria novos
// via IA, mas estes garantem qualidade e disponibilidade imediata.
export const SEED_CASES: ClinicalCase[] = [
  {
    id: "seed-iam",
    title: "Homem, 58 anos, dor torácica",
    specialty: "Cardiologia",
    difficulty: "medio",
    patient: {
      name: "Antônio Pereira",
      age: 58,
      sex: "M",
      occupation: "Motorista de caminhão",
      presentingComplaint: "Dor no peito há 1 hora",
    },
    hidden: {
      history:
        "Dor torácica retroesternal em aperto iniciada há ~1h em repouso, intensidade 8/10, irradiando para braço esquerdo e mandíbula, associada a sudorese fria e náuseas. Hipertenso, diabético tipo 2, tabagista (40 maços-ano), dislipidêmico. Pai faleceu de infarto aos 60 anos. Sedentário, dieta rica em gordura.",
      physicalExam:
        "PA 150/95, FC 98, FR 20, SatO2 96%, afebril. Ansioso, sudoreico. Ausculta cardíaca: bulhas normofonéticas, sem sopros. Pulmonar: murmúrio vesicular presente sem ruídos adventícios. Sem edema de MMII.",
      complementaryExams:
        "ECG: supradesnivelamento de ST em DII, DIII e aVF (parede inferior). Troponina elevada. Glicemia 180. Raio-X de tórax sem alterações agudas.",
      correctDiagnosis: "Infarto agudo do miocárdio com supra de ST (parede inferior)",
      differentials: ["Angina instável", "Dissecção de aorta", "Pericardite", "Embolia pulmonar"],
      idealConduct:
        "MONABCH / protocolo de IAM: AAS + segundo antiagregante, analgesia, oxigênio se hipoxemia, reperfusão (angioplastia primária ou trombólise). Monitorização, acesso venoso, encaminhamento à hemodinâmica.",
      redFlags: ["Dor torácica típica", "Supra de ST", "Sudorese fria", "Irradiação para braço/mandíbula"],
    },
  },
  {
    id: "seed-pneumonia",
    title: "Mulher, 34 anos, tosse e febre",
    specialty: "Pneumologia",
    difficulty: "facil",
    patient: {
      name: "Carla Mendes",
      age: 34,
      sex: "F",
      occupation: "Professora",
      presentingComplaint: "Tosse com catarro e febre há 4 dias",
    },
    hidden: {
      history:
        "Tosse produtiva com expectoração amarelada há 4 dias, febre de até 38,8°C, dor pleurítica à direita e dispneia leve aos esforços. Sem comorbidades, não tabagista. Vacinação em dia. Nega viagens recentes.",
      physicalExam:
        "PA 110/70, FC 96, FR 22, SatO2 94%, Tax 38,5°C. Regular estado geral. Ausculta pulmonar: estertores crepitantes em base direita, com aumento do frêmito toracovocal e submacicez à percussão.",
      complementaryExams:
        "Raio-X de tórax: consolidação em lobo inferior direito. Hemograma: leucocitose com desvio à esquerda. PCR elevada. SatO2 94% em ar ambiente.",
      correctDiagnosis: "Pneumonia adquirida na comunidade (lobo inferior direito)",
      differentials: ["Bronquite aguda", "Tuberculose", "Embolia pulmonar", "COVID-19"],
      idealConduct:
        "Avaliar gravidade (CURB-65). Antibioticoterapia empírica (amoxicilina/macrolídeo conforme protocolo), hidratação, antitérmico, orientações e reavaliação. Internar se critérios de gravidade.",
      redFlags: ["Febre", "Consolidação ao RX", "Hipoxemia leve", "Dor pleurítica"],
    },
  },
  {
    id: "seed-apendicite",
    title: "Adolescente, 16 anos, dor abdominal",
    specialty: "Clínica Médica",
    difficulty: "medio",
    patient: {
      name: "Lucas Oliveira",
      age: 16,
      sex: "M",
      occupation: "Estudante",
      presentingComplaint: "Dor na barriga há 1 dia",
    },
    hidden: {
      history:
        "Dor abdominal iniciada na região periumbilical há ~18h, que migrou para fossa ilíaca direita, em piora progressiva. Anorexia, náuseas, um episódio de vômito. Febre baixa (37,8°C). Sem diarreia. Última evacuação normal.",
      physicalExam:
        "PA 118/76, FC 92, Tax 37,8°C. Dor à palpação profunda em fossa ilíaca direita (ponto de McBurney), Blumberg positivo, Rovsing positivo. Abdome com defesa localizada, sem distensão importante.",
      complementaryExams:
        "Hemograma: leucocitose com desvio à esquerda. USG de abdome: apêndice espessado (>7mm), não compressível, com líquido periapendicular. Beta-HCG não aplicável.",
      correctDiagnosis: "Apendicite aguda",
      differentials: ["Adenite mesentérica", "Gastroenterite", "Cálculo ureteral", "Diverticulite (Meckel)"],
      idealConduct:
        "Jejum, hidratação venosa, analgesia, antibiótico e avaliação cirúrgica para apendicectomia. Não retardar conduta cirúrgica.",
      redFlags: ["Dor migratória para FID", "Blumberg positivo", "Leucocitose", "Defesa abdominal"],
    },
  },
  {
    id: "seed-avc",
    title: "Homem, 67 anos, fraqueza súbita",
    specialty: "Neurologia",
    difficulty: "dificil",
    patient: {
      name: "José Carlos Souza",
      age: 67,
      sex: "M",
      occupation: "Aposentado",
      presentingComplaint: "Braço e perna direitos fracos, começou há 40 minutos",
    },
    hidden: {
      history:
        "Déficit motor súbito em hemicorpo direito iniciado há 40 minutos, associado a dificuldade para falar (fala arrastada). Hipertenso mal controlado, fibrilação atrial sem anticoagulação. Tabagista. Acordou bem, sintomas durante o almoço (horário de início bem definido).",
      physicalExam:
        "PA 178/100, FC irregular 110, afebril. Glasgow 15. Hemiparesia direita (força grau 3), desvio de rima labial à direita, disartria. NIHSS estimado moderado. Sem rigidez de nuca.",
      complementaryExams:
        "TC de crânio sem contraste: sem sinais de hemorragia (exclui sangramento). Glicemia 124. ECG: fibrilação atrial. Tempo de início < 4,5h.",
      correctDiagnosis: "AVC isquêmico (território de artéria cerebral média esquerda)",
      differentials: ["AVC hemorrágico", "Hipoglicemia", "Crise convulsiva com paralisia de Todd", "Enxaqueca complicada"],
      idealConduct:
        "Protocolo de AVC: TC para excluir hemorragia, avaliar janela para trombólise (< 4,5h) com rtPA, controle pressórico cuidadoso, unidade de AVC. Investigar FA para anticoagulação na prevenção secundária.",
      redFlags: ["Déficit focal súbito", "Janela terapêutica", "Fibrilação atrial", "Disartria"],
    },
  },
]

export function getSeedCase(id: string): ClinicalCase | undefined {
  return SEED_CASES.find((c) => c.id === id)
}
