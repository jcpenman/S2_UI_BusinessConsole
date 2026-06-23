// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var selectFieldsModule = angular.module("BC.SavedSearchFields", []);
selectFieldsModule.directive('bcSavedSearchFields', [ function() {
	return {
		restrcit : 'AEC',
		templateUrl : '/socialBPMCommon/script/search/SearchFields.xhtml',
		link : function(scope, element, attrs) {
			var initEventHandlers= function(){
				element.find(".criteria-combo-box").unbind("change").change(
						function() {
							var criteria = jQuery(this).val();					
							var dataTarget = jQuery(this).data("target");
							jQuery(this).closest(".criteria").find("."+dataTarget).removeClass("hidden");
					});
					
					
					element.find(".bc-ss-plus-icon").unbind("click").click(function(){
						var target =  jQuery(this).data("add");
						var elementToAdd = jQuery(this).closest("."+target);
						//Clone Element to be Appended
						var clonedElementHTML =angular.copy(elementToAdd);
						//Make Minus icon visible for appended elements
						jQuery(clonedElementHTML).find(".bc-ss-minus-icon").removeClass("hidden");
						
						//For Elements Gettting appended, only first child needs to be shown
						jQuery(clonedElementHTML).children(":not(:first-child,:last-child)").remove();
						jQuery(clonedElementHTML).children(":last-child").find(".ss-row").addClass("hidden");
						
						
						elementToAdd.parent().append(clonedElementHTML);
						initEventHandlers();
					});
					
					element.find(".bc-ss-minus-icon").unbind("click").click(function(){
						var target =  jQuery(this).data("remove");
						var elementToRemove = jQuery(this).closest("."+target);
						elementToRemove.remove();
						
					});
			};
			initEventHandlers();
			
		}
	}
}]);

/*
 * app.directive('hymn', function() { return { restrict: 'E', link:
 * function(scope, element, attrs) { scope.getContentUrl = function() { return
 * 'content/excerpts/hymn-' + attrs.ver + '.html'; } }, template: '<div
 * ng-include="getContentUrl()"></div>' } });
 */
