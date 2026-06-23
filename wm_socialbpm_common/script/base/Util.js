// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

function componentToHex(c) {
    var hex = parseInt(c).toString(16);
    return hex.length == 1 ? "0" + hex : hex;
}

function rgbToHex(r, g, b) {
    return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
}
function hexToRgb(hex) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}
function hexToRgba(hex,alpha) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
        a:alpha
    } : null;
}
function hexToRgbaString(hex,alpha) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? "rgba("+
         parseInt(result[1], 16)+","+
         parseInt(result[2], 16)+","+
         parseInt(result[3], 16)+","+
         alpha+")"
     : "";
}
function getColorPickerValueInRgba(ref){
	var colorVal = ref.find("input").val();
	if(colorVal=="")
		return "";
	var hexValue = colorVal.split(" ")[0];
	var alpha = colorVal .split(" ")[1].substring(9,colorVal.split(" ")[1].indexOf(")"));
	return hexToRgbaString(hexValue,alpha);
}

function RgbaStringToHex(RgbaString){
	var rgbaValueArr = RgbaString.substring(RgbaString.indexOf("(")+1,RgbaString.indexOf(")"));
	
	rgbaValueArr = rgbaValueArr.split(",");
	
	return rgbToHex(rgbaValueArr[0],rgbaValueArr[1],rgbaValueArr[2]) + " (opacity:" + rgbaValueArr[3] + ")";
}

// SBP-3039 : Method to replace the message for localization
function localize(){
	var message = arguments[0];
	for(var i = 1 ; i < arguments.length ; i++){
		message = message.replace("{"+(i-1)+"}", arguments[i]);
	}
	return message;
} 
