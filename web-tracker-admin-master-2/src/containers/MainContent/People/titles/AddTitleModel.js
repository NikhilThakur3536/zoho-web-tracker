import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Modal } from 'react-responsive-modal';
import { Button } from 'reactstrap';
import { addTitle, editTeam, editTitle } from '../../../../redux/MainAction';
import { toast } from 'react-toastify';

export const AddTitleModel = ({ open, onClose }) => {
  const dispatch = useDispatch();

  const [data, setData] = useState({
    name: '',
  });
  const handleChange = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const onSave = (e) => {
    e.preventDefault();

    if (data.name === '') {
      toast.warn('Please enter name', {
        position: toast.POSITION.TOP_RIGHT,
      });
      return false;
    }

    var Add = {
      name: data?.name,
    };
    dispatch(addTitle(Add));
    console.log('Add', Add);
    setData({
      name: '',
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      showCloseIcon={false}
      classNames={{ modal: 'custom-modal1' }}
    >
      <div className="d-flex justify-content-between align-items-center p-2">
        <h6>Add Team</h6>
        <i
          onClick={onClose}
          className="fa fa-times font-20"
          style={{ cursor: 'pointer' }}
        ></i>
      </div>
      <div className="p-2">
        <div className="form-group mt-1">
          <label htmlFor="username1" className="font-14 text-muted ">
            Name
          </label>
          <input
            type="text"
            name="name"
            value={data.name}
            onChange={handleChange}
            className="form-control"
            id="username1"
            placeholder="Enter name"
          />
        </div>
      </div>

      <div className="modal-footer d-flex justify-content-center align-items-center mt-2">
        <Button
          size="sm"
          type="button"
          className="btn btn-purple"
          onClick={onSave}
        >
          Save
        </Button>
      </div>
    </Modal>
  );
};

export const EditTitleModel = ({ open1, onClose1, item }) => {
  console.log('item', item);
  const dispatch = useDispatch();

  const [data1, setData1] = useState({
    name: item?.name || '',
    status: item?.status || '',
  });
  const handleChange = (e) => {
    const { name, value } = e.target;
    setData1({ ...data1, [name]: value });
  };

  useEffect(() => {
    // Update data1 state whenever the item prop changes
    setData1({
      name: item?.name || '',
      status: item?.status || '',
    });
  }, [item]);

  const onSaveEdit = (e) => {
    e.preventDefault();

    if (item) {
      var Edit = {
        id: item?.id,
        name: data1?.name,
        status: data1?.status,
      };
      dispatch(editTitle(Edit));
      onClose1();
    }
  };

  return (
    <Modal
      open={open1}
      onClose={onClose1}
      showCloseIcon={false}
      classNames={{ modal: 'custom-modal1' }}
    >
      <div className="d-flex justify-content-between align-items-center p-2">
        <h6>Update Team</h6>
        <i
          onClick={onClose1}
          className="fa fa-times font-20"
          style={{ cursor: 'pointer' }}
        ></i>
      </div>

      <div className="p-2">
        <div className="form-group mt-1">
          <label htmlFor="username1" className="font-14 text-muted ">
            Name
          </label>
          <input
            type="text"
            name="name"
            value={data1.name}
            onChange={handleChange}
            className="form-control"
            id="username1"
            placeholder="Enter name"
          />
        </div>

        <div className="form-group mt-1">
          <label for="username1" className="font-14 text-muted ">
            Status
          </label>
          <select
            className="form-control"
            name="status"
            value={data1.status}
            onChange={handleChange}
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">In-Active</option>
          </select>
        </div>
      </div>

      <div className="modal-footer d-flex justify-content-center align-items-center mt-2">
        <Button
          size="sm"
          type="button"
          className="btn btn-purple"
          onClick={onSaveEdit}
        >
          Save
        </Button>
      </div>
    </Modal>
  );
};
