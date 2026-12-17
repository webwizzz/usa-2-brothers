// document.querySelector('')
var timerValue = document.querySelector('[data-timer]');
const deadline = new Date(timerValue.dataset.timer).getTime();
    
var x = setInterval(function () {
    var now = new Date().getTime();
    var t = deadline - now;
    var days = Math.floor(t / (1000 * 60 * 60 * 24));
    var hours = Math.floor((t % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    var minutes = Math.floor((t % (1000 * 60 * 60)) / (1000 * 60));
    var seconds = Math.floor((t % (1000 * 60)) / 1000);
    // Add days to hours if there are more than 24 hours
    hours += days * 24;
    // Display hours and minutes
    document.getElementById("hour").innerHTML = hours;
    document.getElementById("minute").innerHTML = minutes;
    document.getElementById("second").innerHTML = seconds;
    if (t < 0) {
    clearInterval(x);
    document.getElementById("output_element").innerHTML = " {{ endDate }} ";
    document.getElementById("hour").innerHTML = "0";
    document.getElementById("minute").innerHTML = "0";
    document.getElementById("second").innerHTML = "0";
    }
}, 1000);
