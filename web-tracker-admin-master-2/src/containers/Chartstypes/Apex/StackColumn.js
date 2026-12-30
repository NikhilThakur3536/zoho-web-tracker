import React, { Component } from 'react';
import AUX from '../../../hoc/Aux_';
import ReactApexChart from 'react-apexcharts';

class StackColumn extends Component {
  constructor(props) {
    super(props);

    this.state = {
      options: {
        chart: {
          height: 350,
          type: 'bar',
          stacked: true,
        },
        plotOptions: {
          bar: {
            horizontal: false,
          },
        },
        xaxis: {
          categories: [
            'Alpahans S.',
            'Arun D',
            'Jane k',
            'Kulzu j.',
            'Disny L',
            'benzen t',
            'Anjali D.',
            'Anujana V.',
          ],
        },
        yaxis: {
          max: 9, // Set max value to 9
          tickAmount: 9, // Define 9 intervals to get labels from 0 to 9
          labels: {
            formatter: function (val) {
              return val + 'h';
            },
          },
        },
        tooltip: {
          y: {
            formatter: function (val) {
              return val + 'h';
            },
          },
        },
        fill: {
          opacity: 1,
        },
        colors: ['#47b8c6', '#f2f2f2'],
        legend: {
          position: 'top',
          horizontalAlign: 'left',
          offsetX: 40,
        },
      },
      series: [
        {
          name: 'A',
          data: [4, 5, 4, 7, 2, 4, 2, 5],
        },
        {
          name: 'B',
          data: [1, 2, 2, 1, 1, 3, 3, 1],
        },
      ],
    };
  }

  render() {
    return (
      <AUX>
        <ReactApexChart
          options={this.state.options}
          series={this.state.series}
          type="bar"
          height="400"
        />
      </AUX>
    );
  }
}

export default StackColumn;
