// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ValidateDirective = Classes.extend({
	$scope : null,
	$treeElement:null,
	$attrs:null,
	$controller:null,
	$log:null,
	
	init : function(scope,element, attrs, controller, log, EventBus) {
		this.$scope = scope;
		this.$attrs=attrs;
		this.$controller=controller;
		this.defineListeners();
		this.defineScope();
		this.$log = log;
		this.eventBus = EventBus;
		this.vuid = this.$scope.vuid;
		
		var logger= log.getInstance('ValidateDirective',scope.sharedService.getLogLevel());
    	var errorMessage = null;
    	var attrValue = attrs['bcValidate'];
    	var validatorList = [];
    	var tooltipPos = "hint--right";
    	if(attrValue == undefined || attrValue == ''){
    		logger.info("bc-validate attribute value is null");
    		return;
    	}
    	//Fix for SBP-3050 (validation exp does not work well for composite expressions)
    	var getBindExpression = function(rawExp){
    		//replace all composite expressions with scope
    		var bindExp = rawExp.replace(/\[/g,"[scope.");
    		return "scope.".concat(bindExp);
    	};
    	
    	var getValidatorSection = function(scope){
    		return scope.validatorSection;
    	};
    	
    	var setValidatorSection = function(scope,element,validatorAttr){
    		scope.validatorID = scope.utilService.generateUUID();
    		scope.validatorSection = validatorAttr ? element.closest('*[bc-validate-section="'+validatorAttr+'"]') :element.closest('form');
    		scope.validatorSection.attr('uuid',scope.validatorID);	//SBP-3050 - issue 1
    	};
    	
    	var getValidatorID = function(scope){
    		if(scope.validatorID){
    			return scope.validatorID;
    		}
    		return "";
    	};
    	
    	var validateData = function(){
    		var validationFailed = false;
    		for(var j=0;j<validatorList.length;j++){
    			validationFailed = !eval(validatorList[j].expression);
    			if(validationFailed){
    				errorMessage = validatorList[j].errMessage;
    				break;
    			}
    		}
    		if(validationFailed){
    			var errorClass = "hint--error hint--always ";
    			if(element.attr('error-position')){
    				var errorPos = element.attr('error-position');
    				errorClass+= "hint--"+errorPos+" ";
    			}
    			
//    			element.css("background-color", "#ffff66");
    			element.get()[0].style.backgroundColor = '#ffff66';
    			element.closest('div').addClass(errorClass +tooltipPos).attr("data-hint",errorMessage).attr("validation-failed","true");
    			logger.debug('validation failed');
    		} else{
    			element.closest('div').removeClass("hint--error hint--always " +tooltipPos).removeAttr("data-hint").removeAttr("validation-failed");
//    			element.css("background-color", "#ffffff");
    			element.get()[0].style.backgroundColor = '#ffffff';
    		}
    	};
    	/**
    	 * Validate the status of an element
    	 * @param event
    	 * @param clickedFunction
    	 * @param eid - Element ID
    	 */
    	var validateStatus = function(event, clickedFunction, eid){
        	var validatorSection = getValidatorSection(scope);
			var formElement = validatorSection;
    		if(formElement.find("[validation-failed]") == undefined || formElement.find("[validation-failed]").size() == 0){
    			logger.info('form validation got succeeded');
    			if(clickedFunction && clickedFunction == attrs['savecallback']){
    				scope.$eval(attrs['savecallback']);
    			}
				scope.eventBus.fireEvent(NotificationConstants.VALIDATION_SUCCESS,"Validation passed",getValidatorID(scope));
    		} else {
    			scope.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.PROFILE_VALIDATION_ERROR,getValidatorID(scope));
    			logger.error('form validation got failed');
    		}
        
    	};
    	if(attrValue.trim() == 'save'){
    		setValidatorSection(scope,element,attrs['validateSection']);
    		element.on('click', function (event) {
    			scope.clickedFunction = jQuery(this).attr('savecallback');
    			logger.debug('click event generated, firing form validation events');
    			scope.eventBus.fireEvent(EventConstants.VALIDATE_DATA,scope);
    			scope.eventBus.fireEvent(EventConstants.VALIDATE_STATUS + "_" + scope.validatorID,event,scope);
    		});
    		scope.eventBus.addEventListener(EventConstants.VALIDATE_STATUS + "_" + scope.validatorID,function(eventType,event,scope){
    			if(element.attr("id") == "twitter-consumer-key" || element.attr("id") == "twitter-consumer-secret" || element.attr("id") == "twitter-access-token" || element.attr("id") == "twitter-access-token-secret"){
    				if(scope.userPreferences.twitterEnabled!=null && scope.userPreferences.twitterEnabled == "true")
    					validateStatus(event, scope.clickedFunction);
    			}else{
    				validateStatus(event , scope.clickedFunction);
    			}
			});
    		//SBP-3005 - issue c (submit not happenning after input removal)
    		scope.$on('$destroy',function(){
    			scope.eventBus.removeEventListener(EventConstants.VALIDATE_STATUS+"_"+scope.validatorID,function(eventType,event,scope){});
    		});
    		return;
    	}
    	
    	if(element.attr("id") == "twitter-consumer-key" || element.attr("id") == "twitter-consumer-secret" || element.attr("id") == "twitter-access-token" || element.attr("id") == "twitter-access-token-secret"){

    		scope.$watch('userPreferences.twitterEnabled', function(newValue, oldValue) {
        		
        		element.closest('div').removeClass("hint--error hint--always " +tooltipPos).removeAttr("data-hint").removeAttr("validation-failed");
//    			element.css("background-color", "#ffffff");
        		element.get()[0].style.backgroundColor = '#ffffff';
        		
        	});
    		
    	}
    	
    	var valueArray = attrValue.split(',');
    	for(var i=0;i<valueArray.length;i++){
    		valueArray[i] = valueArray[i].trim();
    	}
    	var bindedValueExp = element.attr('data-ng-model') == undefined ? getBindExpression(element.attr('ng-model')) : getBindExpression(element.attr('data-ng-model'));
		var patternTestExpression = ".test(".concat(bindedValueExp).concat(")");
		var nullTestExpression = VALIDATION_REGEX_CONSTANTS.NULL_PTRN.concat(patternTestExpression);
    	for(var i=0;i<valueArray.length;i++){
    		valueArray[i] = valueArray[i].trim();
    		var obj = {};
    		if(valueArray[i] == 'text'){
    			obj.expression = VALIDATION_REGEX_CONSTANTS.TEXT_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.TEXT_ERR;
        	} else if(valueArray[i] == 'numeric'){
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = VALIDATION_REGEX_CONSTANTS.NUMERIC_PTRN.concat(".test(element.val())").concat(" || ").concat("/^null$/.test(element.val())");
        		}else{
        			obj.expression = VALIDATION_REGEX_CONSTANTS.NUMERIC_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
        		}
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.NUMERIC_ERR;
        	} else if(valueArray[i] == 'numeric-float'){
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = VALIDATION_REGEX_CONSTANTS.NUMERIC_FLOAT_PTRN.concat(".test(element.val())");
        		} else {        			
        			obj.expression = VALIDATION_REGEX_CONSTANTS.NUMERIC_FLOAT_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
        		}
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.NUMERIC_ERR;
        	} else if(valueArray[i] == 'alpha-numeric'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.ALPHA_NUMERIC_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.TEXT_ERR;
        	} else if(valueArray[i] == 'email'){
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = VALIDATION_REGEX_CONSTANTS.EMAIL_PTRN.concat(".test(element.val())").concat(" || ").concat("/^null$/.test(element.val())").concat(" || ").concat("element.val()").concat("==''").concat(" || ").concat("element.val()").concat("==undefined");
        		}else{        			
        			obj.expression = VALIDATION_REGEX_CONSTANTS.EMAIL_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression).concat(" || ").concat(bindedValueExp).concat("==''").concat(" || ").concat(bindedValueExp).concat("==undefined");
        		}
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.EMAIL_ERR;
        	} else if(valueArray[i] == 'text-specialchars'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.TEXT_SPCHARS_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.TEXT_ERR;
        	} else if(valueArray[i] == 'alpha-numeric-specialchars'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.ALPHA_NUMERIC_SPCHARS_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.TEXT_ERR;
        	} else if(valueArray[i] == 'numeric-int'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.NUMERIC_INT_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.NUMERIC_ERR;
        	} else if(valueArray[i] == 'not-empty'){
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = ("element.val()!='' && element.val()!='? undefined:undefined ?'"); // '? undefined:undefined ?' is for Select box
        		}else{
        			obj.expression = bindedValueExp.concat("!=''").concat(" && ").concat(bindedValueExp).concat("!=null");
        		}
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.NON_EMPTY_ERR;
        	}else if(valueArray[i] == 'multi-checkbox-mandatory'){
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = ("element.find(':checkbox:checked').length != 0");
        		}
        		obj.errMessage = VALIDATION_ERR_MSG_CONSTANTS.MULTI_CHECKBOX_ERR;
        	}else if(valueArray[i] == 'port'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.PORT_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression).concat(" || ").concat(bindedValueExp).concat("==''");
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.PORT_ERR;
        	}else if(valueArray[i] == 'hostname'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.HOSTNAME_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression).concat(" || ").concat(bindedValueExp).concat("==''");
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.HOSTNAME_ERR;
        	} else if(valueArray[i] == 'url'){
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = VALIDATION_REGEX_CONSTANTS.URL_PTRN.concat(".test(element.val())").concat(" || ").concat("/^null$/.test(element.val())").concat(" || ").concat("element.val() == ''");
        		} else {        			
        			obj.expression = VALIDATION_REGEX_CONSTANTS.URL_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
        		}
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.URL_ERR;
        	} 
    		
        	else if(valueArray[i] == 'date-required'){
        		if(valueArray.indexOf("non-scoped")>=0){        			
        			obj.expression = "element[0].childElements()[0].innerText != 'Click to set the date' && element[0].childElements()[0].innerText != 'Select Date'";
        		}
        		obj.errMessage = "Enter the date";
        	} 
    		
        	else if(valueArray[i] == 'currency'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.CURRENCY_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.CURRENCY_ERR;
        	}
        	else if(valueArray[i] == 'ip-address'){
        		obj.expression = VALIDATION_REGEX_CONSTANTS.IPADDRESS_PTRN.concat(patternTestExpression).concat(" || ").concat(nullTestExpression);
    			obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.IP_ADDRESS_ERR;
        	} else if(valueArray[i].slice(0, 'length'.length) == 'length'){
        		var lengthValue = valueArray[i].slice(valueArray[i].indexOf('=')+1);
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.LENGTH_ERR.concat(lengthValue);
        		obj.expression = bindedValueExp.concat('.length == ').concat(lengthValue);
        	} else if(valueArray[i].slice(0, 'min-value'.length) == 'min-value'){
        		var minValue = valueArray[i].slice(valueArray[i].indexOf('=')+1);
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = ("/\s*/.test(element.val()) && element.val() >= "+minValue);
        		}else{
        			obj.expression = bindedValueExp.concat('>=').concat(minValue);
        		}
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.MIN_VALUE_ERR.concat(minValue);
        	} else if(valueArray[i].slice(0, 'max-value'.length) == 'max-value'){
        		var maxValue = valueArray[i].slice(valueArray[i].indexOf('=')+1);
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = ("/\s*/.test(element.val()) && element.val() <= "+maxValue);
        		}else{
        			obj.expression = bindedValueExp.concat('<=').concat(maxValue);
        		}
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.MAX_VALUE_ERR.concat(maxValue);
        	} else if(valueArray[i].slice(0, 'min-length'.length) == 'min-length'){
        		var minLength = valueArray[i].slice(valueArray[i].indexOf('=')+1);
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.MIN_LENGTH_ERR.concat(minLength);
        		obj.expression = bindedValueExp.concat('.length==0').concat(" || ").concat(bindedValueExp).concat('.length>=').concat(minLength);
        	} else if(valueArray[i].slice(0, 'max-length'.length) == 'max-length'){
        		var maxLength = valueArray[i].slice(valueArray[i].indexOf('=')+1);
        		if(valueArray.indexOf("non-scoped")>=0){
        			obj.expression = ("element.val()=='' || element.val().length <="+maxLength);
        		}else{
        			obj.expression = bindedValueExp.concat('.length<=').concat(maxLength);
        		}
        		obj.errMessage= VALIDATION_ERR_MSG_CONSTANTS.MAX_LENGTH_ERR.concat(" "+maxLength);
        	}else if(valueArray[i].slice(0,'tooltip-pos'.length) == 'tooltip-pos'){
        		tooltipPos = valueArray[i].slice(valueArray[i].indexOf('=')+1);
        	}
    		if(obj.expression != undefined){
    			validatorList[validatorList.length]= obj;
    		}
    		
    	}
    	
    	element.change(function(){
    		logger.debug('element data changed,validating the data..');
    		if(element.attr("id") == "twitter-consumer-key" || element.attr("id") == "twitter-consumer-secret" || element.attr("id") == "twitter-access-token" || element.attr("id") == "twitter-access-token-secret"){
				if(scope.userPreferences.twitterEnabled!=null && scope.userPreferences.twitterEnabled == "true")
					validateData();
			}else{
				validateData();
			}
    	});
    	scope.eventBus.addEventListener(EventConstants.VALIDATE_DATA, function(eventType,scope){
    		var validatorID = getValidatorSection(scope).attr('uuid');
    		if(validatorID == scope.validatorID){ //SBP-3050 - issue 1
    			if(element.attr("id") == "twitter-consumer-key" || element.attr("id") == "twitter-consumer-secret" || element.attr("id") == "twitter-access-token" || element.attr("id") == "twitter-access-token-secret"){
    				if(scope.userPreferences.twitterEnabled!=null && scope.userPreferences.twitterEnabled == "true")
    					validateData();
    			}else{
    				validateData();
    			}
    		}
		});
	},
	
	/**
	 * Initialize listeners needs to be overrided by the subclass. Don't forget
	 * to call _super() to activate
	 */
	defineListeners : function() {
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},

	/**
	 * Use this function to define all scope objects. Give a way to instantaly
	 * view whats available publicly on the scope.
	 */
	defineScope : function() {
		// OVERRIDE
	},

	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		this.eventBus.removeEventListener(EventConstants.VALIDATE_DATA,function(eventType,scope){});
	}
});

angular.module('SBPM.validate',[])
.directive('bcValidate',['$log','EventBus','SharedService','UtilService',function ($log, EventBus, SharedService, UtilService) {
	return {
		 restrict: 'E, A, C',
		 link: function ($scope, element, attrs, controller) {
			 $scope.sharedService = SharedService;
			 $scope.utilService = UtilService;
			 $scope.vuid = $scope.utilService.generateUUID();
			 new ValidateDirective($scope,element, attrs, controller,$log,EventBus);
		 }
	};
}]);