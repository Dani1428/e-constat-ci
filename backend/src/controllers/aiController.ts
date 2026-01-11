import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/authMiddleware';
import { geminiService } from '../services/geminiService';

// Fallback knowledge base for when Gemini API is unavailable
const KNOWLEDGE_BASE: Record<string, string> = {
    blessé: "🚑 En cas de blessé : 1) Appelez immédiatement le 185 (SAMU) ou 170 (Pompiers). 2) Ne déplacez PAS la victime sauf danger imminent. 3) Sécurisez la zone avec un triangle de signalisation. 4) Notez l'heure exacte dans le constat.",
    panne: "🔧 Pour une panne : Contactez un service de remorquage agréé. Utilisez l'onglet 'Remorquage' dans l'app pour trouver les dépanneurs à proximité. Activez vos feux de détresse et placez un triangle à 30m minimum.",
    photo: "📸 Photos obligatoires : 1) Vue d'ensemble de la scène. 2) Dégâts de chaque véhicule (4 angles). 3) Plaques d'immatriculation. 4) Traces de freinage si visibles. 5) Signalisation routière environnante.",
    constat: "📋 Remplir un constat amiable : 1) Identité des conducteurs. 2) Assurances. 3) Circonstances (cochez les cases). 4) Croquis de l'accident. 5) Signatures des deux parties. Ne reconnaissez JAMAIS votre responsabilité sur place.",
    assurance: "🛡️ Assurance : Transmettez le constat à votre assureur sous 5 jours ouvrés. Conservez une copie. En cas de désaccord, l'assurance mandate un expert. Joignez toutes les photos et témoignages.",
    default: "👋 Bonjour ! Je suis E-Constat Intelligence. Posez-moi vos questions sur : les constats d'accident, le code de la route CI, les procédures administratives, ou les services d'urgence."
};

/**
 * Get fallback response based on keywords
 */
function getFallbackResponse(message: string): string {
    const lowerMessage = message.toLowerCase();

    // Check for greetings
    if (lowerMessage.match(/bonjour|salut|hello|hey|bonsoir/)) {
        return KNOWLEDGE_BASE.default;
    }

    // Check keywords
    for (const [keyword, response] of Object.entries(KNOWLEDGE_BASE)) {
        if (lowerMessage.includes(keyword)) {
            return response;
        }
    }

    return "Je peux vous aider avec les constats d'accident, le code de la route ivoirien, et les procédures administratives. Pouvez-vous reformuler votre question ?";
}

/**
 * Chat endpoint - powered by Gemini AI
 */
export const chatWithAi = async (req: AuthRequest, res: Response) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== 'string') {
            return res.status(400).json({ error: 'Message requis' });
        }

        // Check if Gemini API key is configured
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_api_key_here') {
            console.warn('GEMINI_API_KEY not configured, using fallback');
            const fallbackResponse = getFallbackResponse(message);
            return res.json({
                success: true,
                message: fallbackResponse,
                fallback: true,
                timestamp: new Date().toISOString()
            });
        }

        try {
            // Call Gemini AI
            const aiResponse = await geminiService.chat(message);

            res.json({
                success: true,
                message: aiResponse,
                fallback: false,
                timestamp: new Date().toISOString()
            });
        } catch (geminiError) {
            console.error('Gemini API Error:', geminiError);

            // Fallback to rule-based response
            const fallbackResponse = getFallbackResponse(message);
            res.json({
                success: true,
                message: fallbackResponse,
                fallback: true,
                timestamp: new Date().toISOString()
            });
        }
    } catch (error) {
        console.error('Chat Error:', error);
        res.status(500).json({ error: 'Erreur lors du traitement de votre message' });
    }
};

/**
 * Image analysis endpoint - powered by Gemini Vision
 */
export const analyzeImage = async (req: AuthRequest, res: Response) => {
    try {
        const { imageBase64, mimeType, documentType } = req.body;

        if (!imageBase64) {
            return res.status(400).json({ error: 'Image requise (base64)' });
        }

        const currentKey = process.env.GEMINI_API_KEY;
        console.log(`[OCR] DEBUG: GEMINI_API_KEY exists: ${!!currentKey}, length: ${currentKey?.length || 0}`);
        if (currentKey) {
            console.log(`[OCR] DEBUG: Key starts with: ${currentKey.substring(0, 7)}...`);
        }

        if (!currentKey || currentKey === 'your_api_key_here') {
            const hasKey = !!currentKey;
            console.warn(`[OCR] Gemini API Key ${hasKey ? 'is placeholder' : 'is missing'}. Using mock data.`);

            // If it's a document, return a generic placeholder response
            if (documentType) {
                return res.json({
                    success: true,
                    type: documentType,
                    extractedData: {
                        nom: "[NOM_EXTRAIT]",
                        prenom: "[PRENOM_EXTRAIT]",
                        numero: "NUM-SCAN-MOCK-001",
                        dates: { expiration: "01/01/2030" },
                        immatriculation: "XX 000 YY",
                        marque: "MARQUE_VEHICULE",
                        modele: "MODELE_VEHICULE"
                    },
                    fallback: true,
                    note: "Veuillez configurer GEMINI_API_KEY dans le fichier .env pour activer l'extraction réelle."
                });
            }
            return res.json({
                success: true,
                analysis: {
                    summary: "Collision entre deux véhicules légers sur voie urbaine",
                    damages: [
                        { part: "Pare-chocs avant", severity: "Moyen", confidence: 0.85 },
                        { part: "Capot", severity: "Léger", confidence: 0.75 }
                    ],
                    recommendation: "Vérifier l'état des airbags, documenter tous les dégâts visibles"
                },
                fallback: true
            });
        }

        try {
            // If it's a document request, use extractDocumentData
            if (documentType) {
                const analysis = await geminiService.extractDocumentData(
                    imageBase64,
                    mimeType || 'image/jpeg'
                );
                return res.json({
                    success: true,
                    ...analysis,
                    fallback: false,
                    timestamp: new Date().toISOString()
                });
            }

            // Otherwise, use regular accident analysis
            const analysis = await geminiService.analyzeImage(
                imageBase64,
                mimeType || 'image/jpeg'
            );

            // Transform to match expected format
            const damages = analysis.damages?.zones?.map((zone: string, index: number) => ({
                part: zone,
                severity: analysis.damages.severity,
                confidence: analysis.confidence || 0.8
            })) || [];

            res.json({
                success: true,
                analysis: {
                    summary: analysis.summary,
                    damages: damages,
                    recommendation: analysis.recommendations || "Documenter tous les dégâts visibles"
                },
                fallback: false,
                timestamp: new Date().toISOString()
            });
        } catch (geminiError) {
            console.error('Gemini Vision Error:', geminiError);

            // If it's a document request, return placeholder data
            if (documentType) {
                return res.json({
                    success: true,
                    type: documentType,
                    extractedData: {
                        nom: "[ERREUR_IA]",
                        prenom: "[CLE_INVALIDE]",
                        numero: "A-VERIFIER",
                        immatriculation: "A-VERIFIER",
                        dates: { expiration: "01/01/2030" }
                    },
                    fallback: true,
                    error: `Erreur IA: ${geminiError instanceof Error ? geminiError.message : String(geminiError)}. Vérifiez votre clé API.`
                });
            }

            // Return mock analysis as fallback for accident photos
            res.json({
                success: true,
                analysis: {
                    summary: "Analyse visuelle indisponible. Veuillez documenter manuellement les dégâts.",
                    damages: [],
                    recommendation: "Prenez plusieurs photos sous différents angles et remplissez le constat manuellement"
                },
                fallback: true
            });
        }
    } catch (error) {
        console.error('Image Analysis Error:', error);
        res.status(500).json({ error: 'Erreur lors de l\'analyse de l\'image' });
    }
};
