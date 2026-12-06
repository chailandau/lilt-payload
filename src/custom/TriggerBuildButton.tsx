import React, { useState } from 'react';

const TriggerBuildButton = () => {
    const [status, setStatus] = useState<'idle' | 'pending' | 'accepted' | 'error'>('idle');

    const handleClick = async () => {
        setStatus('pending');

        try {
            const response = await fetch('/api/trigger-build', {
                method: 'POST',
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error('Build request failed');
            }

            setStatus('accepted');
        } catch (error) {
            console.error('Build request failed:', error);
            setStatus('error');
        }

        setTimeout(() => setStatus('idle'), 60000);
    };

    const isLimg = process.env.PAYLOAD_PUBLIC_COMPANY === 'limg';
    const building = status !== 'idle';
    const buttonText = building ? 'Building...' : 'Trigger Me';

    return (
        <div className='trigger-build'>
            <button
                className={`trigger-build__btn ${isLimg ? 'teal' : ''}`}
                type='button'
                onClick={handleClick}
                disabled={building}
            >
                {buttonText}
            </button>
            {building && (
                <p className='trigger-build__text'>
                    <i>
                        Build #triggered. Refresh site in 3-5 minutes. If nothing changes after 10 minutes, text Chai :D
                    </i>
                </p>
            )}
        </div>
    );
};

export default TriggerBuildButton;
