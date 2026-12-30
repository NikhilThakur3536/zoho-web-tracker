import moment from 'moment';
import React, { useState } from 'react';
import { Modal } from 'react-responsive-modal';

const AddTimeRequestModal = ({ open, onClose }) => {
  const date = new Date();
  return (
    <Modal
      open={open}
      onClose={onClose}
      showCloseIcon={false}
      classNames={{ modal: 'custom-modal1' }}
    >
      <div className="d-flex justify-content-between align-items-center">
        <h5>Time Request</h5>
        <i
          onClick={onClose}
          className="fa fa-times font-20"
          style={{ cursor: 'pointer' }}
        ></i>
      </div>

      <ul className=" nav nav-tabs nav-tabs-custom " role="tablist">
        <li className="nav-item ">
          <a
            className="nav-link active"
            data-toggle="tab"
            href="#add_time"
            role="tab"
          >
            <span className="d-none d-md-block ">Add Time</span>
            <span className="d-block d-md-none">
              <i className="mdi mdi-home-variant h5"></i>
            </span>
          </a>
        </li>
        <li className="nav-item">
          <a className="nav-link" data-toggle="tab" href="#breack_1" role="tab">
            <span className="d-none d-md-block">Add Break</span>
            <span className="d-block d-md-none">
              <i className="mdi mdi-account h5"></i>
            </span>
          </a>
        </li>
      </ul>

      <div className="tab-content">
        <div className="tab-pane active p-2" id="add_time" role="tabpanel">
          <div className="d-flex flex-column" style={{ gap: '20px' }}>
            <input
              type="date"
              className="form-control "
              id="username2"
              value={moment(date).format('YYYY-MM-DD')}
              style={{ width: '200px' }}
            />
            <select className="form-control">
              <option>Subeesh Kannath</option>
            </select>

            <select className="form-control">
              <option>Project 1</option>
              <option value="true">Project 2</option>
              <option value="false">Project 3</option>
            </select>

            <select className="form-control ">
              <option>Select task</option>
              <option value="true">Team-wide</option>
              <option value="false">Custom</option>
            </select>

            <div className="d-flex align-items-center" style={{ gap: '10px' }}>
              <input type="time" className="form-control" />
              <i className="dripicons-clock"></i>
              <input type="time" className="form-control" />
            </div>

            <select className="form-control ">
              <option>Activity Description</option>
              <option value="true">No</option>
            </select>
          </div>
        </div>
        <div className="tab-pane p-2" id="breack_1" role="tabpanel">
          <div className="d-flex flex-column" style={{ gap: '20px' }}>
            <input
              type="date"
              className="form-control "
              id="username2"
              value={moment(date).format('YYYY-MM-DD')}
              style={{ width: '200px' }}
            />
            <select className="form-control">
              <option>Subeesh Kannath</option>
            </select>

            <select className="form-control ">
              <option>Select break Policy</option>
              <option value="true">Team-wide</option>
              <option value="false">Custom</option>
            </select>

            <div className="d-flex align-items-center" style={{ gap: '10px' }}>
              <input type="time" className="form-control" />
              <i className="dripicons-clock"></i>
              <input type="time" className="form-control" />
            </div>
          </div>
        </div>
      </div>
      <div className="modal-footer d-flex justify-content-center align-items-center mt-2">
        <button type="button" size="sm" className="btn btn-purple">
          Add
        </button>
      </div>
    </Modal>
  );
};

export default AddTimeRequestModal;
