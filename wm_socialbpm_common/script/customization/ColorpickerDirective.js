
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module("SBPM.colorpicker", []).directive('colorpicker', function() {
	  return {
		  restrict: 'E, A, C',
	      link: function (scope, element, attrs, controller) {
	    	  var alignment='right';
	    	  if(attrs.colorpickeralign){
	    		  alignment=attrs.colorpickeralign;
	    	  }
	    	  
	    	  element.colorpicker({
	    		  format: 'rgba', // force this format
	    		  align:alignment
	    	  })
	    	  .on('hidePicker',function(ev){
	    		  var hex =  ev.color.toHex();
	    		  var alpha = ev.color.value.a;
	    		  element.find("input").val(hex+" (opacity:"+alpha+")");
	    	  });
	    	  
	    	  scope.$watch('headerCss', function(newValue, oldValue) {
	    		 
	    	  });
	    	  
	      }
	  };
	})