import React from 'react';
import Modal from 'react-responsive-modal';

const EditRequestTimeModal = ({ open, onClose }) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      showCloseIcon={false}
      classNames={{ modal: 'custom-modal1' }}
    >
      <div className="d-flex justify-content-between align-items-center">
        <h5>Edit time entry</h5>
        <i
          onClick={onClose}
          className="fa fa-times font-20"
          style={{ cursor: 'pointer' }}
        ></i>
      </div>
      <div>
        <div className="d-flex align-items-center mt-3" style={{ gap: '10px' }}>
          <input type="time" className="form-control" value="09:30" />
          <i className="dripicons-clock"></i>
          <input type="time" className="form-control" value="10:30" />
        </div>
      </div>
      <div className="modal-footer mt-2">
        <button type="button" className="btn btn-purple">
          Save
        </button>
      </div>
    </Modal>
  );
};

export default EditRequestTimeModal;
