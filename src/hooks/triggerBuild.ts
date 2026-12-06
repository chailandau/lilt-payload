import axios from 'axios';

export const triggerBuildHook = async () => {
    const webhookUrl = process.env.CAPROVER_WEBHOOK_URL;

    if (!webhookUrl) {
        throw new Error('CAPROVER_WEBHOOK_URL is not configured');
    }

    return axios.post(webhookUrl, undefined, { timeout: 15000 });
};
