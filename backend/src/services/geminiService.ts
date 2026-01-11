import { GoogleGenerativeAI } from '@google/generative-ai';

// Lazily initialize Gemini AI to ensure environment variables are loaded
let genAI: GoogleGenerativeAI | null = null;

function getGenAI() {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_api_key_here' || apiKey.length < 10) {
        throw new Error('GEMINI_API_KEY non configurée ou invalide');
    }
    if (!genAI) {
        // Use default initialization
        genAI = new GoogleGenerativeAI(apiKey);
    }
    return genAI;
}

// System prompt for E-Constat context
const SYSTEM_PROMPT = `Tu es "E-Constat Intelligence", l'assistant IA officiel du Ministère des Transports de Côte d'Ivoire.

CONTEXTE:
- Tu aides les agents de police à remplir des constats d'accident
- Tu fournis des informations sur le code de la route ivoirien
- Tu es expert en procédures administratives CI

RÈGLES:
1. Réponds TOUJOURS en français
2. Sois concis (max 3-4 phrases)
3. Cite les articles de loi quand pertinent
4. Si tu ne sais pas, recommande de contacter un superviseur
5. Utilise un ton professionnel mais accessible

DOMAINES D'EXPERTISE:
- Procédure de constat amiable
- Code de la route CI
- Assurances et responsabilités
- Services d'urgence (pompiers, remorquage)
- Infractions et amendes`;

const IMAGE_ANALYSIS_PROMPT = `Analyse cette photo d'accident de la route en Côte d'Ivoire.

TÂCHE:
Identifie et décris:
1. Type de véhicule(s) impliqué(s)
2. Dommages visibles (localisation et gravité)
3. Éléments de contexte (route, signalisation, météo)
4. Indices sur les circonstances (traces de freinage, débris)

FORMAT DE RÉPONSE (JSON):
{
  "summary": "Description générale en 1 phrase",
  "vehicles": ["Type véhicule 1", "Type véhicule 2"],
  "damages": {
    "severity": "LÉGER|MOYEN|GRAVE",
    "zones": ["Avant gauche", "Portière droite"]
  },
  "context": "Conditions observées",
  "recommendations": "Recommandations pour le constat",
  "confidence": 0.85
}

Sois factuel et précis. Si incertain, indique-le dans le champ confidence.`;

const DOCUMENT_OCR_PROMPT = `Tu es un expert en lecture de documents d'identité et de transport de Côte d'Ivoire.
Analyse cette image d'un document (Permis de conduire, Carte Grise ou Attestation d'Assurance).

CONSIGNES STRICTES:
1. Identifie le type de document : 'permis', 'carte_grise' ou 'assurance'.
2. Extrais les informations suivantes si présentes : Nom, Prénom, Numéro du document, Immatriculation, Marque du véhicule, Modèle, Date d'expiration.
3. Pour les dates, transforme-les au format DD/MM/YYYY (ex: 15/05/2026).
4. Ne retourne RIEN d'autre que du JSON. Pas de texte avant ou après.

FORMAT JSON ATTENDU:
{
  "type": "permis|carte_grise|assurance",
  "extractedData": {
    "nom": "KOFFI",
    "prenom": "Jean Michel",
    "numero": "12345/CI/2023",
    "compagnie": "Nom Assurance",
    "numero_police": "POL-987654",
    "dates": {
      "expiration": "12/10/2026",
      "naissance": "01/01/1985"
    },
    "vehicule": {
      "immatriculation": "1234 AB 01",
      "marque": "Toyota",
      "modele": "Hilux"
    }
  },
  "confidence": 0.95
}`;

export const geminiService = {
    /**
     * Chat with Gemini AI
     */
    async chat(userMessage: string): Promise<string> {
        try {
            const model = getGenAI().getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

            const chat = model.startChat({
                history: [
                    {
                        role: 'user',
                        parts: [{ text: SYSTEM_PROMPT }],
                    },
                    {
                        role: 'model',
                        parts: [{ text: 'Compris. Je suis E-Constat Intelligence, prêt à assister les agents de police de Côte d\'Ivoire.' }],
                    },
                ],
            });

            const result = await chat.sendMessage(userMessage);
            const response = result.response;
            return response.text();
        } catch (error) {
            console.error('Gemini Chat Error:', error);
            throw error;
        }
    },

    /**
     * Extract data from document image
     */
    async extractDocumentData(imageBase64: string, mimeType: string = 'image/jpeg'): Promise<any> {
        try {
            const model = getGenAI().getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

            const result = await model.generateContent([
                DOCUMENT_OCR_PROMPT,
                {
                    inlineData: {
                        data: imageBase64,
                        mimeType: mimeType
                    }
                }
            ]);

            const response = result.response;
            const text = response.text();

            try {
                const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const jsonStr = jsonMatch[1] || jsonMatch[0];
                    return JSON.parse(jsonStr);
                }
                return JSON.parse(text);
            } catch (err) {
                console.error('JSON Parse Error in OCR:', text);
                throw new Error('Impossible de lire les données structurées du document');
            }
        } catch (error) {
            console.error('Document OCR Error:', error);
            throw error;
        }
    },

    /**
     * Analyze image with Gemini Vision
     */
    async analyzeImage(imageBase64: string, mimeType: string = 'image/jpeg'): Promise<any> {
        try {
            const model = getGenAI().getGenerativeModel({ model: 'gemini-1.5-flash-latest' });

            const result = await model.generateContent([
                IMAGE_ANALYSIS_PROMPT,
                {
                    inlineData: {
                        data: imageBase64,
                        mimeType: mimeType
                    }
                }
            ]);

            const response = result.response;
            const text = response.text();

            // Try to parse as JSON
            try {
                // Extract JSON from markdown code blocks if present
                const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || text.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const jsonStr = jsonMatch[1] || jsonMatch[0];
                    return JSON.parse(jsonStr);
                }
                return JSON.parse(text);
            } catch (parseError) {
                // If not JSON, return structured response
                return {
                    summary: text,
                    vehicles: [],
                    damages: { severity: 'INCONNU', zones: [] },
                    context: 'Analyse textuelle',
                    recommendations: 'Vérifier manuellement les détails',
                    confidence: 0.5
                };
            }
        } catch (error) {
            console.error('Gemini Vision Error:', error);
            throw error;
        }
    }
};
