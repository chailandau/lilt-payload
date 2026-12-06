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
        } catch {
            setStatus('error');
        }
    };

    const isLimg = process.env.PAYLOAD_PUBLIC_COMPANY === 'limg';
    const buttonText = status === 'pending' ? 'Requesting build...' : 'Trigger Me';
    const message = status === 'accepted'
        ? 'Build request accepted. Check CapRover for progress.'
        : status === 'error'
          ? 'Build request failed. Check the Payload and CapRover logs.'
          : null;

    return (
        <div className='trigger-build'>
            <button
                className={`trigger-build__btn ${isLimg ? 'teal' : ''}`}
                type='button'
                onClick={handleClick}
                disabled={status === 'pending' || status === 'accepted'}
            >
                {buttonText}
            </button>
            {message && <p className='trigger-build__text'>{message}</p>}
        </div>
    );
};

export default TriggerBuildButton;
