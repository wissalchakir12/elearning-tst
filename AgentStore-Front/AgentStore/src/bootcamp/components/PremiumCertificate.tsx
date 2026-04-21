'use client';

import React from 'react';

export type CertificateData = {
  userName: string;
  courseName: string;
  lessonName?: string;
  issueDate: string;
  certificateId: string;
  organizationName: string;
  signerLeftName: string;
  signerLeftRole: string;
  signerRightName: string;
  signerRightRole: string;
};

type Props = {
  data: CertificateData;
  variant?: 'recognition' | 'completion';
};

export function PremiumCertificate({ data, variant = 'recognition' }: Props) {
  const subtitle =
    variant === 'recognition' ? 'OF RECOGNITION' : 'OF COMPLETION';

  const description = data.lessonName
    ? `This certificate is awarded to ${data.userName} for successfully completing the course "${data.courseName}" and the lesson "${data.lessonName}".`
    : `This certificate is awarded to ${data.userName} for successfully completing the course "${data.courseName}".`;

  return (
    <div className="cert-wrapper">
      <div className="cert-page">
        <div className="cert-corner cert-corner--top-left" />
        <div className="cert-corner cert-corner--bottom-right" />

        <div className="cert-border">
          <div className="cert-inner">
            <div className="cert-top-strip" />

            <header className="cert-header">
              <div className="cert-org">{data.organizationName}</div>
              <h1 className="cert-title">CERTIFICATE</h1>
              <div className="cert-subtitle">{subtitle}</div>
            </header>

            <main className="cert-body">
              <p className="cert-line-small">THIS CERTIFICATE IS AWARDED TO</p>
              <p className="cert-name">{data.userName}</p>

              <p className="cert-description">{description}</p>

              <div className="cert-meta">
                <div className="cert-meta-item">
                  <span className="cert-meta-label">Date</span>
                  <span className="cert-meta-value">{data.issueDate}</span>
                </div>
                <div className="cert-meta-item">
                  <span className="cert-meta-label">Certificate ID</span>
                  <span className="cert-meta-value">{data.certificateId}</span>
                </div>
              </div>
            </main>

            <footer className="cert-footer">
              <div className="cert-signatures">
                <div className="cert-signature-block">
                  <div className="cert-signature-line" />
                  <div className="cert-signature-name">
                    {data.signerLeftName}
                  </div>
                  <div className="cert-signature-role">
                    {data.signerLeftRole}
                  </div>
                </div>

                <div className="cert-seal">
                  <div className="cert-seal-inner">
                    <span className="cert-seal-text-top">OFFICIAL</span>
                    <span className="cert-seal-text-center">SEAL</span>
                    <span className="cert-seal-text-bottom">
                      {data.organizationName}
                    </span>
                  </div>
                </div>

                <div className="cert-signature-block">
                  <div className="cert-signature-line" />
                  <div className="cert-signature-name">
                    {data.signerRightName}
                  </div>
                  <div className="cert-signature-role">
                    {data.signerRightRole}
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>

      <style jsx>{`
        .cert-wrapper {
          width: 100%;
          display: flex;
          justify-content: center;
          padding: 1.5rem;
          box-sizing: border-box;
        }

        .cert-page {
          position: relative;
          width: 1120px;
          max-width: 100%;
          aspect-ratio: 297 / 210;
          background: #f8f7f3;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(15, 17, 32, 0.25);
        }

        .cert-border {
          position: absolute;
          inset: 18px;
          border: 2px solid #c79b3b;
          box-sizing: border-box;
        }

        .cert-inner {
          position: relative;
          inset: 0;
          margin: 18px;
          border: 1px solid rgba(199, 155, 59, 0.5);
          background: #fdfbf7;
          box-sizing: border-box;
          padding: 40px 60px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 32px;
        }

        .cert-top-strip {
          height: 6px;
          width: 100%;
          background: linear-gradient(90deg, #0f4f46, #c79b3b, #0f4f46);
          margin-bottom: 24px;
        }

        .cert-header {
          text-align: center;
        }

        .cert-org {
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 14px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #0f4f46;
          margin-bottom: 8px;
        }

        .cert-title {
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 40px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
          margin: 0;
          color: #0f4f46;
        }

        .cert-subtitle {
          margin-top: 8px;
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 16px;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          color: #c79b3b;
        }

        .cert-body {
          text-align: center;
          margin-top: 24px;
        }

        .cert-line-small {
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 12px;
          letter-spacing: 0.26em;
          text-transform: uppercase;
          color: #555;
          margin-bottom: 20px;
        }

        .cert-name {
          font-family: 'Playfair Display', 'Georgia', serif;
          font-size: 44px;
          color: #0f4f46;
          margin: 0 0 16px;
        }

        .cert-description {
          max-width: 620px;
          margin: 0 auto;
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 14px;
          line-height: 1.6;
          color: #444;
        }

        .cert-meta {
          margin-top: 28px;
          display: flex;
          justify-content: center;
          gap: 48px;
          font-family: 'Georgia', 'Times New Roman', serif;
          font-size: 12px;
          color: #555;
        }

        .cert-meta-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }

        .cert-meta-label {
          text-transform: uppercase;
          letter-spacing: 0.18em;
          font-size: 10px;
          color: #777;
        }

        .cert-meta-value {
          font-weight: 600;
          color: #333;
        }

        .cert-footer {
          margin-top: 32px;
        }

        .cert-signatures {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
        }

        .cert-signature-block {
          width: 32%;
          text-align: center;
          font-family: 'Georgia', 'Times New Roman', serif;
        }

        .cert-signature-line {
          height: 1px;
          background: rgba(0, 0, 0, 0.26);
          margin-bottom: 10px;
        }

        .cert-signature-name {
          font-size: 13px;
          font-weight: 600;
          color: #222;
        }

        .cert-signature-role {
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #777;
        }

        .cert-seal {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #fef6df, #c79b3b);
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .cert-seal-inner {
          width: 96px;
          height: 96px;
          border-radius: 50%;
          border: 3px solid rgba(255, 255, 255, 0.8);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 8px;
          box-sizing: border-box;
        }

        .cert-seal-text-top {
          font-size: 9px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(0, 0, 0, 0.7);
        }

        .cert-seal-text-center {
          font-size: 18px;
          font-weight: 700;
          color: rgba(0, 0, 0, 0.85);
          margin: 2px 0;
        }

        .cert-seal-text-bottom {
          font-size: 8px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: rgba(0, 0, 0, 0.7);
        }

        .cert-corner {
          position: absolute;
          width: 280px;
          height: 180px;
          background: transparent;
          pointer-events: none;
        }

        .cert-corner--top-left {
          top: 0;
          left: 0;
          background-image: linear-gradient(
            135deg,
            #0f4f46 0%,
            #0f4f46 55%,
            transparent 55%
          );
        }

        .cert-corner--bottom-right {
          right: 0;
          bottom: 0;
          background-image: linear-gradient(
            -45deg,
            #0f4f46 0%,
            #0f4f46 55%,
            transparent 55%
          );
        }

        @media (max-width: 900px) {
          .cert-page {
            width: 100%;
          }
          .cert-inner {
            padding: 32px 24px;
          }
          .cert-signatures {
            flex-direction: column;
            gap: 24px;
          }
          .cert-signature-block {
            width: 100%;
          }
        }

        @media print {
          .cert-wrapper {
            padding: 0;
          }
          .cert-page {
            width: 100%;
            height: auto;
            aspect-ratio: auto;
            box-shadow: none;
          }
        }
      `}</style>
    </div>
  );
}
