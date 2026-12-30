'use client';

import AUX from '../../../hoc/Aux_';

const RealTimeComingSoon = () => {
  return (
    <AUX>
      <div className="page-content-wrapper">
        <div className="container-fluid">
          <div className="row pt-4 px-3" style={{ minHeight: '72vh' }}>
            <div className="col-12 d-flex align-items-center justify-content-center bg-white text-primary">
              <div className="text-center">
                <i className="fa fa-rocket fa-5x mb-4"></i>
                <h2 className="display-4 fw-bold mb-2">Coming Soon...</h2>
                <p className="lead">We're working on something amazing!</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        .backdrop-blur {
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }

        .animate__animated {
          animation-duration: 1s;
          animation-fill-mode: both;
        }

        .animate__fadeInUp {
          animation-name: fadeInUp;
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translate3d(0, 40px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .btn:hover {
          transform: translateY(-2px);
          transition: all 0.3s ease;
        }

        .progress-bar-animated {
          animation: progress-bar-stripes 1s linear infinite;
        }

        @media (max-width: 768px) {
          .display-2 {
            font-size: 2.5rem;
          }
          .display-4 {
            font-size: 1.8rem;
          }
        }
      `}</style>
    </AUX>
  );
};

export default RealTimeComingSoon;
