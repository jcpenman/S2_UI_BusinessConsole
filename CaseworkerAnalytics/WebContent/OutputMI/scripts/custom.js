'use strict';
//Add your angular modules/services/directives here

OutputMI_76FE8790_E3DC_1039_8964_1_module.directive('outputDataTable',[function(){
	return{
		restrict : 'E,A,C',
		
		link : function($scope,element,attrs,controller){
			
			//convert the String to bool for checkbox selection. Alternatively use ng-true-value / ng-false-value.
			$scope.config.params.paging = eval ($scope.config.params.paging);
			$scope.config.params.ordering = eval ($scope.config.params.ordering);
			$scope.config.params.showInfo = eval ($scope.config.params.showInfo);
			$scope.config.params.stateSave = eval($scope.config.params.stateSave);
			$scope.config.params.scrollX = eval ($scope.config.params.scrollX);
			
			var empOptions = {
					"paging"	:   $scope.config.params.paging,
			        "ordering"	: 	$scope.config.params.ordering,
			        "info"		:   $scope.config.params.showInfo,
			        "order"		: 	[eval($scope.config.params.order)],
			        "stateSave"	: 	$scope.config.params.stateSave,
			        "pagingType":	$scope.config.params.pagingType, // numbers/simple/simple_numbers/full/full_numbers
			        "scrollY" 	: 	$scope.config.params.scrollY,
			        "scrollX" 	: 	$scope.config.params.scrollX,
			        "language"	: 	{
				            "decimal"		: $scope.config.params.decimal,
				            "thousands"		: $scope.config.params.thousands,
				            "lengthMenu"	: $scope.config.params.lengthMenu,
				            "zeroRecords"	: $scope.config.params.zeroRecords,
				            "info"			: $scope.config.params.pagingInfo,
				            "infoEmpty"		: $scope.config.params.infoEmpty,
				            "infoFiltered"	: $scope.config.params.infoFiltered
			        },
			        dom: 'frtip', // f > filtering input, r > processing , t > table, i > information, p > pagination
			       
			        "deferRender": true, // only create nodes required for view
			        "order": [[ 0, "desc" ]],
			        colReorder: true,
			}

			jQuery.fn.dataTable.moment('DD/MM/YYYY'); // This sorts the dates using datetime-moment.js
			element.find('#employee-table').DataTable(empOptions);
			
		}
	}

}]);



OutputMI_76FE8790_E3DC_1039_8964_1_module.directive('outputdaterangepicker', ['EventBus', function(EventBus) {
	return {
		restrict: 'E, A, C',
		link: function(scope, element, attr, controller) {

			var current = moment().tz(scope.sharedService.getUserPreferenceByName('currentUserTimeZone'));
			var start;
			var end;
			if (scope.startDate != null && scope.endDate != null) {
				start = scope.startDate;
				end = scope.endDate;
			} else {
				start = current;
				end = current;
			}
			var format = scope.sharedService.getUserPreferenceByName('currentUserDateFormat').toUpperCase() + ' ' +
				scope.sharedService.getUserPreferenceByName('currentUserTimeFormat');

			function updateDates(start, end) {
				scope.updateDateRange({ startDate: start, endDate: end });
			}

			element.daterangepicker({
					locale: {
						applyLabel: scope.i18n.SBPCORI0253,
						cancelLabel: scope.i18n.SBPCORI0205,
						format: 'DD/MM/YYYY', // apply formating to the locale for the daterangepicker_start/_end values
					},
					startDate: start,
					endDate: end,
					maxDate: current,
					timePicker: true,
					format: format,
					timePickerIncrement: 1,
					showDropdowns: true,
					applyClass: 'bc-button',
					cancelClass: 'bc-button bc-button-link'
				}
			);
			element.on('apply.daterangepicker', function(ev, picker) {
				updateDates(picker.startDate, picker.endDate);
			});
		}
	};
}]);


