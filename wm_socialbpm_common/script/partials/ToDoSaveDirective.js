//Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author BHTI
 */
angular.module('BC.todosave', []).directive('todosave', ['UtilService',function(UtilService){
	'use strict';
	return {
		restrict : 'A',

		link : function(scope, element, attrs, ctrl) {
			
			var localElement = element;
			var localScope = scope;
			
			scope.showValidationError = function(message){
				localElement.find("#gt-TemplateName").closest(".validate-text").attr("data-hint",message);
			};
			
			scope.removeValidationError = function(){
				localElement.find("#gt-TemplateName").closest(".validate-text").removeAttr("data-hint");
			};
			
		}

	}
}]);