
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author VIT
 */

angular.module("BC.daterangepicker", []).directive("daterangepicker", ['EventBus', function(EventBus){
	return {
		restrict : 'E, A, C',
		link : function(scope, element, attr, controller){
			
			var selfScope = scope;
			var eventBus = EventBus;
			var start = moment().tz(scope.sharedService.getUserPreferenceByName("currentUserTimeZone"));
			var end = moment().tz(scope.sharedService.getUserPreferenceByName("currentUserTimeZone"));
			var format = scope.sharedService.getUserPreferenceByName("currentUserDateFormat").toUpperCase()+" "+scope.sharedService.getUserPreferenceByName("currentUserTimeFormat");
			
		    function updateDates(start, end)
		    {
		    	eventBus.fireEvent("UPDATE_DATE_RANGE", {"startDate" : start, "endDate" : end});
		    	element.children("span").html(start.format(format) + '  -  ' + end.format(format));
		    }
			
			element.daterangepicker({
						"locale" : {
							"applyLabel" : scope.i18n.SBPCORI0253,
							"cancelLabel" : scope.i18n.SBPCORI0205,
						},
						"startDate" : start,
						"endDate" : end,
						"minDate": start,
						"timePicker" : true,
						"format" : format,
						"timePickerIncrement" : 1,
						"showDropdowns" : true,
						"applyClass" : 'bc-button',
						"cancelClass" : 'bc-button bc-button-link'
						}, updateDates
					);
			updateDates(start, end);
		}
	}
}]);