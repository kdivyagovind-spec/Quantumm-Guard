import {
  AlgorithmFamily,
  DataShelfLife,
  EnvironmentType,
  PqcEvaluationResult,
  RiskLevel,
  UsageContext,
  WorkspaceSettings,
} from '../types/pqc';

export interface AlgorithmDefinition {
  name: string;
  family: AlgorithmFamily;
  classicalBits: number;
  quantumBits: number;
  attackAlgorithm: "Shor's Algorithm" | "Grover's Algorithm" | 'Quantum-Resistant';
  baseRisk: RiskLevel;
  recommendedStandard: string;
  recommendedAlgorithm: string;
  hybridOption: string;
  quantumThreatVector: string;
}

export const SUPPORTED_ALGORITHMS: AlgorithmDefinition[] = [
  {
    name: 'RSA-1024',
    family: 'Asymmetric (RSA)',
    classicalBits: 80,
    quantumBits: 0,
    attackAlgorithm: "Shor's Algorithm",
    baseRisk: 'High Risk',
    recommendedStandard: 'NIST FIPS 203 / FIPS 204',
    recommendedAlgorithm: 'ML-KEM-768 / ML-DSA-65',
    hybridOption: 'X25519MLKEM768 (TLS 1.3)',
    quantumThreatVector:
      'Deprecated key size classically and completely broken in polynomial time by a cryptanalytically relevant quantum computer running Shor’s integer factorization.',
  },
  {
    name: 'RSA-2048',
    family: 'Asymmetric (RSA)',
    classicalBits: 112,
    quantumBits: 0,
    attackAlgorithm: "Shor's Algorithm",
    baseRisk: 'High Risk',
    recommendedStandard: 'NIST FIPS 203 / FIPS 204',
    recommendedAlgorithm: 'ML-KEM-768 / ML-DSA-65',
    hybridOption: 'X25519MLKEM768 + ECDSA/ML-DSA dual cert',
    quantumThreatVector:
      'Vulnerable to Shor’s algorithm for prime factorization. High Harvest-Now-Decrypt-Later (HNDL) exposure for long-lived TLS traffic and encrypted payloads.',
  },
  {
    name: 'RSA-4096',
    family: 'Asymmetric (RSA)',
    classicalBits: 140,
    quantumBits: 0,
    attackAlgorithm: "Shor's Algorithm",
    baseRisk: 'High Risk',
    recommendedStandard: 'NIST FIPS 203 / FIPS 204',
    recommendedAlgorithm: 'ML-KEM-1024 / ML-DSA-87',
    hybridOption: 'SecP384r1MLKEM1024',
    quantumThreatVector:
      'Increasing classical modulus size does not resist Shor’s algorithm; quantum gate depth scales polynomially with key length.',
  },
  {
    name: 'ECC P-256',
    family: 'Asymmetric (ECC)',
    classicalBits: 128,
    quantumBits: 0,
    attackAlgorithm: "Shor's Algorithm",
    baseRisk: 'High Risk',
    recommendedStandard: 'NIST FIPS 203 / FIPS 204',
    recommendedAlgorithm: 'ML-KEM-768 / ML-DSA-65',
    hybridOption: 'X25519MLKEM768',
    quantumThreatVector:
      'Elliptic curve discrete logarithm problem (ECDLP) is solved efficiently by Shor’s algorithm, requiring fewer logical qubits than RSA-2048.',
  },
  {
    name: 'ECDSA P-384',
    family: 'Asymmetric (ECC)',
    classicalBits: 192,
    quantumBits: 0,
    attackAlgorithm: "Shor's Algorithm",
    baseRisk: 'High Risk',
    recommendedStandard: 'NIST FIPS 204',
    recommendedAlgorithm: 'ML-DSA-87',
    hybridOption: 'Composite ECDSA P-384 + ML-DSA-65',
    quantumThreatVector:
      'Susceptible to Shor’s algorithm on elliptic curve groups; authentication and code-signing roots must transition to lattice-based signatures.',
  },
  {
    name: 'ECDHE-RSA',
    family: 'Asymmetric (ECC)',
    classicalBits: 128,
    quantumBits: 0,
    attackAlgorithm: "Shor's Algorithm",
    baseRisk: 'High Risk',
    recommendedStandard: 'NIST FIPS 203',
    recommendedAlgorithm: 'ML-KEM-768',
    hybridOption: 'X25519MLKEM768',
    quantumThreatVector:
      'Both ephemeral ECDHE key exchange and RSA server authentication are broken by Shor’s algorithm, exposing recorded sessions to HNDL decryption.',
  },
  {
    name: 'AES-128',
    family: 'Symmetric Cipher',
    classicalBits: 128,
    quantumBits: 64,
    attackAlgorithm: "Grover's Algorithm",
    baseRisk: 'Medium Risk',
    recommendedStandard: 'NIST SP 800-131A / CNSA 2.0',
    recommendedAlgorithm: 'AES-256-GCM',
    hybridOption: 'Upgrade key schedule to 256-bit AES-GCM',
    quantumThreatVector:
      'Grover’s quantum search algorithm provides a quadratic speedup, reducing 128-bit symmetric security to an effective 64-bit quantum margin.',
  },
  {
    name: 'SHA-256 / HMAC',
    family: 'Hash / MAC',
    classicalBits: 128,
    quantumBits: 85,
    attackAlgorithm: "Grover's Algorithm",
    baseRisk: 'Medium Risk',
    recommendedStandard: 'NSA CNSA 2.0 / FIPS 180-4',
    recommendedAlgorithm: 'SHA-384 or SHA-512',
    hybridOption: 'HMAC-SHA-384',
    quantumThreatVector:
      'Acceptable for short-lived HMACs, though quantum collision/preimage bounds suggest upgrading long-term integrity roots to SHA-384 or SHA-512.',
  },
  {
    name: 'SHA-384',
    family: 'Hash / MAC',
    classicalBits: 192,
    quantumBits: 128,
    attackAlgorithm: "Grover's Algorithm",
    baseRisk: 'Medium Risk',
    recommendedStandard: 'NSA CNSA 2.0 Compliant',
    recommendedAlgorithm: 'SHA-384 / SHA-512',
    hybridOption: 'Retain SHA-384 with ML-DSA signatures',
    quantumThreatVector:
      'Provides 128-bit quantum collision resistance; retains medium review flag only when paired with legacy PKI certificate chains.',
  },
  {
    name: 'AES-256',
    family: 'Symmetric Cipher',
    classicalBits: 256,
    quantumBits: 128,
    attackAlgorithm: "Grover's Algorithm",
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST / CNSA 2.0 Quantum-Safe',
    recommendedAlgorithm: 'AES-256 (Retain)',
    hybridOption: 'Wrap symmetric keys with ML-KEM-1024',
    quantumThreatVector:
      'Retains 128-bit post-quantum security even under Grover’s quadratic speedup, meeting NIST Level 5 symmetric resilience.',
  },
  {
    name: 'AES-256-GCM',
    family: 'Symmetric Cipher',
    classicalBits: 256,
    quantumBits: 128,
    attackAlgorithm: "Grover's Algorithm",
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST / CNSA 2.0 Quantum-Safe',
    recommendedAlgorithm: 'AES-256-GCM (Retain)',
    hybridOption: 'Combine with ML-KEM-768 session negotiation',
    quantumThreatVector:
      'Authenticated 256-bit AEAD encryption remains quantum-resistant against Grover’s search.',
  },
  {
    name: 'ChaCha20-Poly1305',
    family: 'Symmetric Cipher',
    classicalBits: 256,
    quantumBits: 128,
    attackAlgorithm: "Grover's Algorithm",
    baseRisk: 'Low Risk',
    recommendedStandard: 'RFC 8439 / Quantum-Safe Symmetric',
    recommendedAlgorithm: 'ChaCha20-Poly1305 (Retain)',
    hybridOption: 'Pair with X25519MLKEM768 key exchange',
    quantumThreatVector:
      '256-bit key space maintains 128-bit post-quantum security under Grover’s algorithm.',
  },
  {
    name: 'ML-KEM-768',
    family: 'Post-Quantum (NIST)',
    classicalBits: 192,
    quantumBits: 192,
    attackAlgorithm: 'Quantum-Resistant',
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST FIPS 203 (ML-KEM)',
    recommendedAlgorithm: 'ML-KEM-768 (Active)',
    hybridOption: 'X25519MLKEM768',
    quantumThreatVector:
      'Module-Lattice Key Encapsulation Mechanism (NIST Level 3) resistant to both classical and known quantum algorithms.',
  },
  {
    name: 'ML-KEM-1024 / Hybrid',
    family: 'Post-Quantum (NIST)',
    classicalBits: 256,
    quantumBits: 256,
    attackAlgorithm: 'Quantum-Resistant',
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST FIPS 203 / CNSA 2.0',
    recommendedAlgorithm: 'ML-KEM-1024 (Active)',
    hybridOption: 'SecP384r1MLKEM1024',
    quantumThreatVector:
      'NIST Level 5 lattice KEM with classical hybrid fallback; exceeds NSA CNSA 2.0 requirements.',
  },
  {
    name: 'ML-DSA-65',
    family: 'Post-Quantum (NIST)',
    classicalBits: 192,
    quantumBits: 192,
    attackAlgorithm: 'Quantum-Resistant',
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST FIPS 204 (ML-DSA)',
    recommendedAlgorithm: 'ML-DSA-65 (Active)',
    hybridOption: 'Dual-sign with ECDSA P-256 during transition',
    quantumThreatVector:
      'Module-Lattice Digital Signature Algorithm (NIST Level 3) providing quantum-safe authentication and integrity.',
  },
  {
    name: 'ML-DSA-87',
    family: 'Post-Quantum (NIST)',
    classicalBits: 256,
    quantumBits: 256,
    attackAlgorithm: 'Quantum-Resistant',
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST FIPS 204 / CNSA 2.0',
    recommendedAlgorithm: 'ML-DSA-87 (Active)',
    hybridOption: 'Composite ML-DSA-87 + ECDSA P-384',
    quantumThreatVector:
      'Highest-tier FIPS 204 lattice signature parameter set for root CAs and firmware signing.',
  },
  {
    name: 'SLH-DSA-256s',
    family: 'Post-Quantum (NIST)',
    classicalBits: 256,
    quantumBits: 256,
    attackAlgorithm: 'Quantum-Resistant',
    baseRisk: 'Low Risk',
    recommendedStandard: 'NIST FIPS 205 (SLH-DSA)',
    recommendedAlgorithm: 'SLH-DSA-256s (Active)',
    hybridOption: 'Stateless hash-based fallback root',
    quantumThreatVector:
      'Stateless hash-based signature relying solely on hash security assumptions, immune to lattice cryptanalysis.',
  },
];

export function getAlgorithmDefinition(algorithmName: string): AlgorithmDefinition {
  const exact = SUPPORTED_ALGORITHMS.find(
    (a) => a.name.toLowerCase() === algorithmName.toLowerCase()
  );
  if (exact) return exact;

  // Fallback heuristic for custom algorithm entries
  const lower = algorithmName.toLowerCase();
  if (lower.includes('ml-kem') || lower.includes('ml-dsa') || lower.includes('slh-dsa')) {
    return SUPPORTED_ALGORITHMS.find((a) => a.name === 'ML-KEM-768')!;
  }
  if (lower.includes('aes-256') || lower.includes('chacha')) {
    return SUPPORTED_ALGORITHMS.find((a) => a.name === 'AES-256')!;
  }
  if (lower.includes('aes-128') || lower.includes('sha-256')) {
    return SUPPORTED_ALGORITHMS.find((a) => a.name === 'AES-128')!;
  }
  return SUPPORTED_ALGORITHMS.find((a) => a.name === 'RSA-2048')!;
}

export function evaluateCryptographicSystem(
  params: {
    algorithm: string;
    usage: UsageContext;
    environment: EnvironmentType;
    shelfLife: DataShelfLife;
  },
  settings?: Pick<WorkspaceSettings, 'complianceProfile' | 'treatAes128AsHighRisk' | 'flagLongShelfLifeSymmetric'>
): PqcEvaluationResult {
  const def = getAlgorithmDefinition(params.algorithm);
  let risk: RiskLevel = def.baseRisk;

  if (
    settings?.treatAes128AsHighRisk &&
    params.algorithm === 'AES-128'
  ) {
    risk = 'High Risk';
  }

  if (
    settings?.complianceProfile === 'NSA CNSA 2.0' &&
    params.algorithm === 'SHA-256 / HMAC'
  ) {
    risk = 'High Risk';
  }

  if (
    settings?.flagLongShelfLifeSymmetric &&
    def.family === 'Symmetric Cipher' &&
    params.algorithm === 'AES-128' &&
    (params.shelfLife === '5–10 Years' || params.shelfLife === '10+ Years')
  ) {
    risk = 'High Risk';
  }

  // Determine HNDL urgency
  let hndlUrgency: 'Critical' | 'Elevated' | 'Low' = 'Low';
  if (def.attackAlgorithm === "Shor's Algorithm") {
    if (
      params.environment === 'Public Internet' ||
      params.environment === 'Partner Extranet' ||
      params.shelfLife === '5–10 Years' ||
      params.shelfLife === '10+ Years'
    ) {
      hndlUrgency = 'Critical';
    } else {
      hndlUrgency = 'Elevated';
    }
  } else if (risk === 'Medium Risk') {
    hndlUrgency = 'Elevated';
  }

  // Context-aware recommended algorithm
  let recommendedAlgorithm = def.recommendedAlgorithm;
  let recommendedStandard = def.recommendedStandard;
  let hybridOption = def.hybridOption;

  if (def.attackAlgorithm === "Shor's Algorithm") {
    if (params.usage === 'Digital Signatures') {
      recommendedStandard = 'NIST FIPS 204 (ML-DSA)';
      recommendedAlgorithm =
        settings?.complianceProfile === 'NSA CNSA 2.0' ? 'ML-DSA-87' : 'ML-DSA-65';
      hybridOption = 'Composite ECDSA + ML-DSA-65 dual signature';
    } else if (params.usage === 'TLS / Key Exchange') {
      recommendedStandard = 'NIST FIPS 203 (ML-KEM)';
      recommendedAlgorithm =
        settings?.complianceProfile === 'NSA CNSA 2.0' ? 'ML-KEM-1024' : 'ML-KEM-768';
      hybridOption = 'X25519MLKEM768 (TLS 1.3 Hybrid)';
    }
  }

  const remediationSteps: string[] = [];
  if (risk === 'High Risk') {
    remediationSteps.push(
      `Inventory all ${params.usage.toLowerCase()} endpoints and certificate chains relying on ${params.algorithm} inside ${params.environment}.`
    );
    remediationSteps.push(
      `Enable hybrid transition (${hybridOption}) to protect against Harvest-Now-Decrypt-Later interception for ${params.shelfLife} retention data.`
    );
    remediationSteps.push(
      `Migrate target workloads to ${recommendedAlgorithm} (${recommendedStandard}) and validate client compatibility.`
    );
  } else if (risk === 'Medium Risk') {
    remediationSteps.push(
      `Verify key rotation cadence for ${params.algorithm} across ${params.environment} nodes.`
    );
    remediationSteps.push(
      `Schedule upgrade to ${recommendedAlgorithm} (${recommendedStandard}) during the next cryptographic lifecycle refresh.`
    );
  } else {
    remediationSteps.push(
      `Maintain current ${params.algorithm} deployment and enforce automated key rotation policies.`
    );
    remediationSteps.push(
      `Monitor NIST and CNSA 2.0 parameter updates for ongoing post-quantum compliance.`
    );
  }

  const rationale =
    def.attackAlgorithm === "Shor's Algorithm"
      ? `${params.algorithm} relies on integer factorization or discrete logarithms, which are vulnerable to Shor’s algorithm. Because this workload operates in ${params.environment} with a ${params.shelfLife} confidentiality horizon, HNDL exposure is ${hndlUrgency.toLowerCase()}.`
      : def.attackAlgorithm === "Grover's Algorithm"
        ? `${params.algorithm} is affected only by Grover’s quadratic search speedup, leaving ${def.quantumBits} bits of effective post-quantum security (${risk.toLowerCase()} under ${settings?.complianceProfile ?? 'NIST Baseline'}).`
        : `${params.algorithm} is a NIST-standardized post-quantum algorithm providing ${def.quantumBits}-bit quantum resistance against known cryptanalytic attacks.`;

  return {
    algorithm: params.algorithm,
    family: def.family,
    risk,
    quantumThreatVector: def.quantumThreatVector,
    attackAlgorithm: def.attackAlgorithm,
    classicalSecurityBits: def.classicalBits,
    quantumSecurityBits: def.quantumBits,
    hndlUrgency,
    recommendedStandard,
    recommendedAlgorithm,
    hybridOption,
    rationale,
    remediationSteps,
  };
}
